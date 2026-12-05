#!/usr/bin/env bash
# Pi Reach 部署腳本：從原始碼建置 relay 並上線，含備份與健康檢查
#
# 用法：
#   ./deploy.sh                 # 建置目前 checkout 的版本（tag 作為映像標籤）
#   ./deploy.sh own-v2          # 指定標籤
#   KEEP=3 ./deploy.sh          # 保留最近 3 份 DB 備份
set -euo pipefail

REPO_DIR="${REPO_DIR:-/root/pi-reach-src}"
DEPLOY_DIR="${DEPLOY_DIR:-/root/pi-reach}"
DATA_DIR="$DEPLOY_DIR/data"
KEEP="${KEEP:-5}"
PORT="${PI_REACH_RELAY_PORT:-3000}"

log() { printf '\033[36m[deploy]\033[0m %s\n' "$*"; }
die() { printf '\033[31m[fail]\033[0m %s\n' "$*" >&2; exit 1; }

cd "$REPO_DIR"

TAG="${1:-$(git describe --tags --always --dirty 2>/dev/null || echo dev)}"
IMAGE="pi-reach-relay:$TAG"
log "repo=$REPO_DIR tag=$TAG image=$IMAGE"

# 1) 備份 DB（有就備）
mkdir -p "$DATA_DIR" "$DEPLOY_DIR/backup"
if [ -f "$DATA_DIR/relay.sqlite" ]; then
  STAMP="$(date +%Y%m%d-%H%M%S)"
  # 用 sqlite 的 .backup 取得一致的快照；沒有 sqlite3 就退回 cp（WAL 模式下仍可用）
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$DATA_DIR/relay.sqlite" ".backup '$DEPLOY_DIR/backup/relay-$STAMP.sqlite'"
  else
    cp -a "$DATA_DIR/relay.sqlite" "$DEPLOY_DIR/backup/relay-$STAMP.sqlite"
  fi
  log "backup: relay-$STAMP.sqlite"
  # 只留最近 $KEEP 份
  ls -1t "$DEPLOY_DIR"/backup/relay-*.sqlite 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm -f
fi

# 2) 建置映像（relay/Dockerfile 需要 repo 根目錄作為 context）
log "building $IMAGE"
docker build -q -f relay/Dockerfile -t "$IMAGE" . || die "build failed"

# 3) 更新 override 的 image 標籤並上線
OVERRIDE="$DEPLOY_DIR/docker-compose.override.yml"
if grep -q '^    image: pi-reach-relay:' "$OVERRIDE"; then
  sed -i "s|^    image: pi-reach-relay:.*|    image: $IMAGE|" "$OVERRIDE"
else
  die "override 檔案格式不符，請檢查 $OVERRIDE"
fi
log "override image → $IMAGE"

cd "$DEPLOY_DIR"
docker compose up -d relay
log "waiting for health…"
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then
    log "healthy"
    docker compose ps relay
    log "done (tag $TAG)"
    exit 0
  fi
  sleep 1
done
die "relay did not become healthy in 30s; 用 ./rollback.sh 回滾"
