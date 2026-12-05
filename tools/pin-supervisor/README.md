# Pi Reach pin 常駐 supervisor

讓你在 Pi Reach 儀表板（`/sessions`）上 **★ pin** 的會話，在本機開機登入後自動常駐上線，
手機端就不必先「開著 Pi」才能連。

## 運作方式

- 每 60 秒向 relay 取 `pinned=1` 的會話清單（`/api/sessions`）。
- 對「已 pin、離線、本機也沒在跑」的會話，以 `--mode rpc` 常駐啟動：
  `pi --session <sessionId>`，工作目錄用索引裡的 `cwd`。
- 取消 pin → 只會停掉**本脚本啟動的**進程；你手動開的可見視窗不受影響。

### 為什麼是 `--mode rpc`

沒有任何 TTY 的父進程（登入啟動、排程工作）下：

| 方式 | 結果 |
|---|---|
| TUI + 關閉 stdin | 立刻 EOF 退出 |
| TUI + 保持 stdin 開啟 | 把 stdin 當管道輸入，卡在等 EOF，session 根本沒啟動 |
| **rpc + 保持 stdin 開啟** | ✅ 正常啟動、載入 extension、回應 `session_query` |

rpc 模式會把事件以 NDJSON 印到 stdout，因此腳本把它丟到 `NUL`，只留 stderr 到 `sessions/<id>.log`（超過 2 MB 會重置）。

## 檔案

| 檔案 | 用途 |
|---|---|
| `supervisor.ps1` | 主程式（常駐循環） |
| `config.json` | relay 位址與 token 檔路徑；可選 `nodePath` / `launcherPath` |
| `token.txt` | relay 管理 token（ACL 已限制為目前使用者） |
| `supervisor.log` | 執行記錄（啟動／停止／失敗） |
| `supervisor.lock` | 單實例鎖（PID） |
| `sessions/` | 每個常駐會話的 stderr |

## 啟動方式

登入自動啟動：`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\pi-pin-supervisor.cmd`

手動：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File D:\AIChat\pin-supervisor\supervisor.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File D:\AIChat\pin-supervisor\supervisor.ps1 -Once -DryRun   # 只看會做什麼
```

想改成「開機即跑（不必登入）」需要管理員權限註冊排程工作：

```powershell
# 以系統管理員開啟 PowerShell 後執行
schtasks /Create /TN PiReachPinSupervisor /SC ONLOGON /RL LIMITED `
  /TR "powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"D:\AIChat\pin-supervisor\supervisor.ps1\"" /F
```

## 停止 / 移除

```powershell
# 停掉 supervisor 與它開的常駐會話
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
  Where-Object { $_.CommandLine -like '*pin-supervisor*' } |
  ForEach-Object { taskkill /PID $_.ProcessId /T /F }

Remove-Item "C:\Users\<你>\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\pi-pin-supervisor.cmd"
```

## 已知限制

- 常駐會話的存活綁在 supervisor 進程上：supervisor 被關掉，常駐會話也會結束（下次啟動會自動補回）。
- 同一個 session 只允許一份進程；若你的可見視窗正在跑該會話，supervisor 會跳過（`skip ... already running`）。
- relay 不可達時不做任何停機決策，只寫 log 並重試。
- token 是明碼檔案（ACL 限制為目前使用者）；要輪替就改 `relay.env` 後重啟 relay，並更新 `token.txt`。
