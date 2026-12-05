#!/usr/bin/env bash
# 安裝 / 更新 nginx 站點設定：把 admin token 與儀表板 key 渲染進模板
set -euo pipefail

REPO_DIR="${REPO_DIR:-/root/pi-reach-src}"
DEPLOY_DIR="${DEPLOY_DIR:-/root/pi-reach}"
TEMPLATE="$REPO_DIR/deploy/nginx/pi-reach-pwa.conf.template"
TARGET="/etc/nginx/sites-enabled/pi-reach-pwa"
ENV_FILE="$DEPLOY_DIR/relay.env"
KEY_FILE="$DEPLOY_DIR/data/.dashboard-key"

log() { printf '\033[36m[nginx]\033[0m %s\n' "$*"; }

[ -f "$TEMPLATE" ] || { echo "缺少模板：$TEMPLATE" >&2; exit 1; }
[ -f "$ENV_FILE" ]  || { echo "缺少 relay.env：$ENV_FILE" >&2; exit 1; }

TOKEN="$(sed -n 's/^PI_REACH_RELAY_ADMIN_TOKEN=//p' "$ENV_FILE")"
[ -n "$TOKEN" ] || { echo "relay.env 沒有 PI_REACH_RELAY_ADMIN_TOKEN" >&2; exit 1; }

# 儀表板舊入口用的 key：沒有就產生一個（可選，主要給 curl/書籤用）
if [ ! -f "$KEY_FILE" ]; then
  openssl rand -hex 16 > "$KEY_FILE"
  chmod 600 "$KEY_FILE"
  log "產生 dashboard key: $KEY_FILE"
fi
KEY="$(cat "$KEY_FILE")"

[ -f "$TARGET" ] && cp -a "$TARGET" "$TARGET.bak-$(date +%Y%m%d-%H%M%S)"

sed -e "s|__ADMIN_TOKEN__|$TOKEN|g" -e "s|__DASHBOARD_KEY__|$KEY|g" \
  "$TEMPLATE" > "$TARGET"

nginx -t
systemctl reload nginx
log "已套用，入口：https://pr.cypilu.cloud:8443/login"
