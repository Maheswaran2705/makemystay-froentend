#!/usr/bin/env bash

set -e

# -----------------------------
# ENVIRONMENT SELECTION
# -----------------------------
ENV=${1:-production}
if [[ "$ENV" == "production" ]]; then
  DEPLOY_ENV_FILE=".deploy.env"
else
  DEPLOY_ENV_FILE=".deploy.$ENV.env"
fi

if [[ ! -f "$DEPLOY_ENV_FILE" ]]; then
  echo "❌ Deployment config file $DEPLOY_ENV_FILE not found"
  echo "   Create $DEPLOY_ENV_FILE with DEPLOY_HOST, DEPLOY_USER, DEPLOY_PATH, and PEM_KEY."
  exit 1
fi

# Load deployment settings (never bundled into Next.js or dist/)
set -a
# shellcheck source=/dev/null
source "$DEPLOY_ENV_FILE"
set +a

# -----------------------------
# DEFAULTS
# -----------------------------
DEPLOY_USER=${DEPLOY_USER:-ubuntu}
DEPLOY_GROUP=${DEPLOY_GROUP:-$DEPLOY_USER}
PEM_KEY=${PEM_KEY:-"$HOME/.ssh/mmsr_deploy_key.pem"}
# Sync built static assets only (nginx root). Set DEPLOY_SOURCE=. to rsync the whole repo (legacy).
DEPLOY_SOURCE=${DEPLOY_SOURCE:-dist}
# If true, run sudo mkdir + chown on DEPLOY_PATH before rsync so ubuntu can replace root-owned files.
REMOTE_PREP_OWNERSHIP=${REMOTE_PREP_OWNERSHIP:-true}
DRY_RUN=${DRY_RUN:-false}

# -----------------------------
# VALIDATION
# -----------------------------
if [[ -z "$DEPLOY_HOST" || -z "$DEPLOY_PATH" ]]; then
  echo "❌ Missing required variables (DEPLOY_HOST / DEPLOY_PATH)"
  exit 1
fi

if [[ ! -f "$PEM_KEY" ]]; then
  # It might be an absolute path or relative to home. Let's strictly check.
  # The original script does this so we'll keep it.
  echo "❌ PEM key not found: $PEM_KEY"
  exit 1
fi

# -----------------------------
# FLAGS
# -----------------------------
RSYNC_FLAGS="-avz --delete"
SSH_OPTS="-o StrictHostKeyChecking=no -o ConnectTimeout=60"

if [[ "$DRY_RUN" == true ]]; then
  echo "🧪 DRY RUN MODE"
  RSYNC_FLAGS="$RSYNC_FLAGS --dry-run"
fi

# -----------------------------
# INFO
# -----------------------------
echo "🚀 Deploying to $ENV"
echo "Hosts: $DEPLOY_HOST"
echo "Path: $DEPLOY_PATH"

# -----------------------------
# BUILD STEP
# -----------------------------
echo "📦 Building..."

# Example (uncomment if needed)
npm ci
npm run build

# -----------------------------
# UPLOAD
# -----------------------------
if [[ "$DEPLOY_SOURCE" != "." && ! -d "$DEPLOY_SOURCE" ]]; then
  echo "❌ Build output not found: $DEPLOY_SOURCE (run npm run build first)"
  exit 1
fi

if [[ "$DEPLOY_SOURCE" != "." ]]; then
  # Safety check: never sync env or deploy credential files to web root
  rm -f "${DEPLOY_SOURCE}"/.env* "${DEPLOY_SOURCE}"/.deploy.env* 2>/dev/null || true
  for hero_asset in hero-sunset.avif hero-sunset-mobile.avif; do
    if [[ ! -f "${DEPLOY_SOURCE}/public/images/blog/${hero_asset}" ]]; then
      echo "❌ Missing ${DEPLOY_SOURCE}/public/images/blog/${hero_asset}"
      echo "   Run: npm run build  (includes optimize:hero)"
      exit 1
    fi
  done
  echo "✅ Optimized hero assets found in ${DEPLOY_SOURCE}/public"
fi

RSYNC_FROM="./"
if [[ "$DEPLOY_SOURCE" != "." ]]; then
  RSYNC_FROM="${DEPLOY_SOURCE}/"
fi

# Split hosts by comma
IFS=',' read -ra HOSTS <<< "$DEPLOY_HOST"

SKIPPED_HOSTS=()
DEPLOYED_HOSTS=()

for HOST in "${HOSTS[@]}"; do
  HOST=$(echo "$HOST" | xargs) # trim whitespace
  
  echo "🔍 Checking SSH connectivity to $HOST..."
  if ! ssh -o ConnectTimeout=15 -o BatchMode=yes -o StrictHostKeyChecking=no -i "$PEM_KEY" "$DEPLOY_USER@$HOST" exit 2>/dev/null; then
    echo "❌ Unreachable host (will fail the deploy): $HOST"
    SKIPPED_HOSTS+=("$HOST")
    continue
  fi

  echo "📤 Syncing files to $HOST (${RSYNC_FROM} → $DEPLOY_PATH)..."

  if [[ "$REMOTE_PREP_OWNERSHIP" == true && "$DRY_RUN" != true ]]; then
    echo "🔐 Ensuring deploy user can write $DEPLOY_PATH (sudo on server)..."
    ssh $SSH_OPTS -i "$PEM_KEY" "$DEPLOY_USER@$HOST" \
      "TARGET_PATH=\$(readlink -m '$DEPLOY_PATH'); sudo mkdir -p \"\$TARGET_PATH\" && sudo chown -R $DEPLOY_USER:$DEPLOY_GROUP \"\$TARGET_PATH\"; if [ -L '$DEPLOY_PATH' ]; then sudo chown -h $DEPLOY_USER:$DEPLOY_GROUP '$DEPLOY_PATH'; fi"
  fi

  RSYNC_EXTRA=(--exclude '.git')
  # Standalone dist/ must include its traced node_modules; only skip repo-root node_modules.
  if [[ "$DEPLOY_SOURCE" == "." ]]; then
    RSYNC_EXTRA+=(--exclude 'node_modules')
  fi

  rsync $RSYNC_FLAGS \
    -e "ssh $SSH_OPTS -i $PEM_KEY" \
    "${RSYNC_EXTRA[@]}" \
    "$RSYNC_FROM" "$DEPLOY_USER@$HOST:${DEPLOY_PATH%/}/"

  # -----------------------------
  # REMOTE EXECUTION
  # -----------------------------
  echo "⚙️ Running remote commands on $HOST..."

  ssh $SSH_OPTS -i "$PEM_KEY" "$DEPLOY_USER@$HOST" << EOF
    set -e

    cd "$DEPLOY_PATH"

    # Ensure files are world-readable (local 600 modes are preserved by rsync -a and make nginx 403)
    chmod -R u+rwX,go+rX "$DEPLOY_PATH" 2>/dev/null || true

    # Remove any legacy static sitemap*.xml files so Next.js dynamic /sitemap.xml is always served
    rm -f public/sitemap*.xml dist/public/sitemap*.xml 2>/dev/null || true

    echo "🔁 Restarting Next.js app..."
    if systemctl cat makemystay-next.service >/dev/null 2>&1; then
      sudo systemctl stop makemystay-next 2>/dev/null || true
      if sudo fuser 3000/tcp >/dev/null 2>&1; then
        echo "⚠️  Clearing stray process on port 3000..."
        sudo fuser -k 3000/tcp >/dev/null 2>&1 || true
        sleep 1
      fi
      sudo systemctl start makemystay-next
      sleep 2
      sudo systemctl is-active makemystay-next
      curl -sf -o /dev/null http://127.0.0.1:3000/health.json && echo "Next.js responding on :3000" || {
        echo "❌ Health check failed on :3000"
        sudo journalctl -u makemystay-next -n 20 --no-pager
        exit 1
      }
    elif [ -f server.js ]; then
      echo "⚠️  makemystay-next.service missing — restarting node server.js (install once: deploy/install-next-on-ec2.sh)"
      pkill -f "${DEPLOY_PATH}/server.js" 2>/dev/null || true
      sleep 1
      nohup env NODE_ENV=production PORT=3000 node server.js >> /tmp/makemystay-next.log 2>&1 &
      sleep 2
      curl -sf -o /dev/null http://127.0.0.1:3000/health.json && echo "Next.js responding on :3000" || echo "⚠️  health check failed — see /tmp/makemystay-next.log"
    else
      echo "❌ server.js not found in $DEPLOY_PATH"
      exit 1
    fi

    if command -v nginx >/dev/null 2>&1; then
      sudo nginx -t && sudo systemctl reload nginx
    fi

    echo "✅ Server updated"
EOF

  DEPLOYED_HOSTS+=("$HOST")
done

if [[ ${#SKIPPED_HOSTS[@]} -gt 0 ]]; then
  echo ""
  echo "❌ Deployment INCOMPLETE — these hosts were NOT updated: ${SKIPPED_HOSTS[*]}"
  echo "   Updated: ${DEPLOYED_HOSTS[*]:-none}"
  exit 1
fi

# -----------------------------
# POST-DEPLOY PUBLIC CHECK
# -----------------------------
if [[ "$DRY_RUN" != true ]]; then
  SITE_URL=${SITE_URL:-https://makemystay.ai}
  CHECK_FAILED=()
  for P in /robots.txt /llms.txt /sitemap.xml /1b5990f2bdeeb5a71604df3773b66f31.txt /; do
    CODE=$(curl -s -o /dev/null -m 15 -w '%{http_code}' -A "Googlebot" "${SITE_URL}${P}" || echo 000)
    if [[ "$CODE" == "200" ]]; then
      echo "✅ ${SITE_URL}${P} → 200"
    else
      echo "❌ ${SITE_URL}${P} → ${CODE}"
      CHECK_FAILED+=("$P")
    fi
  done
  if [[ ${#CHECK_FAILED[@]} -gt 0 ]]; then
    echo "❌ Post-deploy check FAILED for: ${CHECK_FAILED[*]}"
    exit 1
  fi
fi

# -----------------------------
# INDEXNOW: tell Bing (ChatGPT search / Copilot) the site changed
# -----------------------------
if [[ "$DRY_RUN" != true && "${SKIP_INDEXNOW:-false}" != true ]]; then
  echo "📣 Pinging IndexNow..."
  node scripts/indexnow-ping.mjs || echo "⚠️  IndexNow ping failed (deploy itself is fine). Retry: npm run indexnow"
fi

echo "🎉 Deployment SUCCESS (${DEPLOYED_HOSTS[*]})"
