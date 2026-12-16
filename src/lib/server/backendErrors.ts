/**
 * Shared server-side backend availability error and fetch retry helpers.
 *
 * Distinguishes:
 *  - Backend reachable + 404 / empty results -> normal 404/410 or noindex,follow
 *  - Backend unreachable / timeout / 5xx    -> BackendUnavailableError (503 Retry-After: 300)
 */

export class BackendUnavailableError extends Error {
    public readonly statusCode = 503;
    public readonly retryAfterSeconds = 300;
    public readonly causeError?: unknown;

    constructor(message = 'Backend API is temporarily unavailable', causeError?: unknown) {
        super(message);
        this.name = 'BackendUnavailableError';
        this.causeError = causeError;
    }
}

export function isBackendUnavailableError(err: unknown): boolean {
    if (err instanceof BackendUnavailableError) return true;
    if (!err || typeof err !== 'object') return false;
    const e = err as Record<string, unknown>;
    const status = typeof e.status === 'number' ? e.status : typeof e.statusCode === 'number' ? e.statusCode : undefined;
    if (status !== undefined && (status === 0 || status >= 500)) return true;
    const msg = typeof e.message === 'string' ? e.message.toLowerCase() : '';
    const code = typeof e.code === 'string' ? e.code.toUpperCase() : '';
    if (
        code === 'ECONNREFUSED' ||
        code === 'ECONNABORTED' ||
        code === 'ETIMEDOUT' ||
        code === 'ENOTFOUND' ||
        code === 'ECONNRESET' ||
        code === 'ABORT_ERR'
    ) {
        return true;
    }
    return (
        msg.includes('cannot reach the backend') ||
        msg.includes('request timed out') ||
        msg.includes('fetch failed') ||
        msg.includes('econnrefused') ||
        msg.includes('aborted')
    );
}

/**
 * Native `fetch` wrapper with an 8s timeout and 1 automatic retry on
 * network failure, timeout, or 5xx response (never retries 4xx/404).
 */
export async function fetchWithTimeoutAndRetry(
    url: string,
    init: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {},
    timeoutMs = 8000,
    maxRetries = 1,
): Promise<Response> {
    let lastErr: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(url, {
                ...init,
                signal: controller.signal,
            });
            clearTimeout(timer);
            if (res.status >= 500) {
                lastErr = new BackendUnavailableError(`Backend returned HTTP ${res.status} for ${url}`);
                if (attempt < maxRetries) {
                    await new Promise((r) => setTimeout(r, 250));
                    continue;
                }
                throw lastErr;
            }
            return res;
        } catch (err) {
            clearTimeout(timer);
            if (err instanceof BackendUnavailableError) {
                throw err;
            }
            lastErr = err;
            if (attempt < maxRetries) {
                await new Promise((r) => setTimeout(r, 250));
                continue;
            }
        }
    }
    throw new BackendUnavailableError(`Unable to reach backend at ${url}`, lastErr);
}
