#!/usr/bin/env node
/**
 * IndexNow ping: tells Bing (and Yandex, Seznam, Naver via the shared IndexNow network)
 * that makemystay.ai pages changed, so they are re-crawled within minutes instead of weeks.
 * Bing's index feeds ChatGPT search and Copilot, so this speeds up AI citations.
 *
 * Usage:
 *   node scripts/indexnow-ping.mjs                 # every URL in the live sitemap
 *   node scripts/indexnow-ping.mjs <url> [<url>…]  # only these URLs
 *
 * The key file must be live at https://makemystay.ai/1b5990f2bdeeb5a71604df3773b66f31.txt (public/1b5990f2bdeeb5a71604df3773b66f31.txt).
 */
const HOST = 'makemystay.ai';
const SITE = `https://${HOST}`;
const KEY = '1b5990f2bdeeb5a71604df3773b66f31';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_PER_REQUEST = 10000;

async function fetchText(url) {
    const res = await fetch(url, { headers: { 'User-Agent': 'makemystay-indexnow/1.0' } });
    if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
    return res.text();
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));

async function sitemapUrls(url, depth = 0) {
    const xml = await fetchText(url);
    if (/<sitemapindex/i.test(xml) && depth < 2) {
        const out = [];
        for (const child of locs(xml)) out.push(...(await sitemapUrls(child, depth + 1)));
        return out;
    }
    return locs(xml);
}

async function main() {
    // Refuse to ping if the key file is not live, otherwise IndexNow rejects every request.
    const live = (await fetchText(KEY_LOCATION).catch(() => '')).trim();
    if (live !== KEY) {
        console.error(`❌ IndexNow key file not live at ${KEY_LOCATION} — deploy public/${KEY}.txt first.`);
        process.exit(1);
    }

    const args = process.argv.slice(2);
    let urls = args.length ? args : await sitemapUrls(`${SITE}/sitemap.xml`);
    urls = [...new Set(urls)].filter((u) => {
        try { return new URL(u).host === HOST; } catch { return false; }
    });
    if (!urls.length) {
        console.error('❌ No makemystay.ai URLs to submit.');
        process.exit(1);
    }

    for (let i = 0; i < urls.length; i += MAX_PER_REQUEST) {
        const urlList = urls.slice(i, i + MAX_PER_REQUEST);
        const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
        });
        // 200 = accepted, 202 = accepted (key validation pending). Anything else is a problem.
        if (res.status === 200 || res.status === 202) {
            console.log(`✅ IndexNow: submitted ${urlList.length} URLs (HTTP ${res.status})`);
        } else {
            console.error(`❌ IndexNow HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
            process.exit(1);
        }
    }
}

main().catch((err) => {
    console.error('❌ IndexNow ping failed:', err.message);
    process.exit(1);
});
