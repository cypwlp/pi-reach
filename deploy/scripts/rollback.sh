#!/usr/bin/env bash
# Pi Reach 回滾：切回上一個可用映像；沒有映像時，完全回到官方版本
#
# 用法：
#   ./rollback.sh                # 回到上一個 tag 的映像
#   ./rollback.sh --official     # 完全回到官方 ghcr 映像（會失去 /sessions /login）
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:-/root/pi-reach}"
OVERRIDE="$DEPLOY_DIR/docker-compose.override.yml"
PORT="${PI_REACH_RELAY_PORT:-3000}"

log() { printf '\033[36m[rollback]\033[0m %s\n' "$*"; }

cd "$DEPLOY_DIR"

if [ "${1:-}" = "--official" ]; then
  log "回到官方映像（移除 override）"
  mv -f "$OVERRIDE" "$OVERRIDE.disabled-$(date +%Y%m%d-%H%M%S)"
  log "注意：/sessions、/login、/quick 會 404；nginx 也需還原（見 deploy/README.md）"
else
  # 從本機映像挑一個「不是目前使用中」的最新 tag
  CURRENT="$(grep -oP '^    image: pi-reach-relay:\K.*' "$OVERRIDE" || true)"
  PREV="$(docker images --format '{{.Repository}}:{{.Tag}} {{.CreatedAt}}' 'pi-reach-relay' \
          | grep -v "$CURRENT" | sort -k2 -r | head -1 | awk '{print $1}')"
  if [ -z "$PREV" ]; then
    log "沒有其他可用映像，改用 --official"
    exec "$0" --official
  fi
  log "切回 $PREV"
  sed -i "s|^    image: pi-reach-relay:.*|    image: $PREV|" "$OVERRIDE"
fi

docker compose up -d relay
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then
    log "healthy"
    docker compose ps relay
    exit 0
  fi
  sleep 1
done
log "relay 未在 30 秒內恢復，請手動檢查 docker logs pi-reach-relay"
exit 1
