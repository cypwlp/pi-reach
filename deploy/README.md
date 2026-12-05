# Pi Reach 自架部署（own 分支）

這個目錄放「自架 relay + 自訂 extension」的部署產物，讓伺服器永遠從**原始碼**建置，
不需要再「拿官方映像覆蓋 dist」。

## 架構

```
GitHub: 你的帳號/pi-reach (fork)
   └─ own 分支（本分支）──────► 伺服器 /root/pi-reach-src（git clone，之後 git pull）
                                    │
                                    ├─ docker build -f relay/Dockerfile -t pi-reach-relay:<tag>
                                    └─ /root/pi-reach/docker-compose.override.yml（image: <tag>）
```

| 元件 | 來源 | 更新方式 |
|---|---|---|
| relay | 本 repo `relay/` | `./deploy.sh`（build + 上線 + 健康檢查）|
| PWA | 官方 `ghcr.io/.../pi-reach-pwa` | 未修改，直接沿用 |
| extension | 本 repo `pi-extension/` | `pi install git:<repo>@<tag>` |
| nginx | `deploy/nginx/pi-reach-pwa.conf.template` | `install-nginx.sh` |

## 一次性安裝

```bash
# 1) 伺服器上取原始碼
git clone https://github.com/<你的帳號>/pi-reach.git /root/pi-reach-src
cd /root/pi-reach-src && git checkout own

# 2) 準備 relay.env（只做一次，之後保留）
cat > /root/pi-reach/relay.env <<EOF
PI_REACH_RELAY_DB=/data/relay.sqlite
PI_REACH_RELAY_ADMIN_TOKEN=$(openssl rand -hex 24)
PI_REACH_AUTH_USER=pi
PI_REACH_AUTH_PASSWORD=$(openssl rand -base64 12 | tr -d '/+=')
PI_REACH_AUTH_TOTP=$(openssl rand -hex 20 | tr 'a-f' 'A-F')
PI_REACH_RELAY_QUICK_SECRET=$(openssl rand -hex 32)
EOF
chmod 600 /root/pi-reach/relay.env

# 3) override + 首次部署
cp deploy/compose/docker-compose.override.yml /root/pi-reach/
bash deploy/scripts/deploy.sh own-v1

# 4) nginx（會自動把 token/key 填進模板）
sudo bash deploy/scripts/install-nginx.sh
```

## 日常更新

```bash
cd /root/pi-reach-src
git pull && git checkout <new-tag>
bash deploy/scripts/deploy.sh <new-tag>
```

`deploy.sh` 會：備份 SQLite → build → 更新 override → `docker compose up -d` → 健康檢查（失敗會提示回滾）。

## 回滾

```bash
bash deploy/scripts/rollback.sh            # 回上一個本地映像
bash deploy/scripts/rollback.sh --official # 完全回官方版（/sessions、/login 會失效）
```

## 版本與協議

`pi-extension` 與 `relay` 共用 `packages/protocol`。改協議時：

1. 先改 `packages/protocol`，兩邊一起升級
2. `pi-extension` 版本號 +1，並打 tag
3. PWA 若無改動可留原版，但**大版本要對應**（pi-reach 有版本耦合）
4. 本機 `pi install git:<repo>@<tag>` 更新

## 注意

- `relay.env` 內含密碼與 token，**不要進 git**（已在 .gitignore）
- `data/relay.sqlite` 是唯一狀態，備份在 `/root/pi-reach/backup/`
- 443 對外不通（未備案網域），所有入口走 `:8443`
