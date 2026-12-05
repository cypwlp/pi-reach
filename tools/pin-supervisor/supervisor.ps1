# Pi Reach pin 常駐 supervisor
#
# 每 60 秒向 relay 索取「常駐（resident）」會話清單，對「離線且本機沒在跑」的會話
# 以常駐方式啟動 `pi --session <id>`（工作目錄取索引裡的 cwd）。
#
# 為什麼不是單純 Start-Process：
#   沒有任何 TTY 的父進程（排程工作、隱藏視窗）下：
#     - TUI 模式會把 stdin 當管道輸入而卡住（等不到 EOF）
#     - 直接關掉 stdin 則會立刻 EOF 退出
#   所以用 `--mode rpc` + .NET Process 保持 stdin 管線開啟（不寫入、不關閉）。
#   rpc 模式會把事件以 NDJSON 印到 stdout，這裡直接丟到 NUL 避免日誌爆量。
#   子進程的存活綁在這個 supervisor 進程上：supervisor 結束，常駐會話也結束。
#
# 用法：
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\supervisor.ps1            # 常駐循環
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\supervisor.ps1 -Once       # 跑一輪（子進程會隨之結束）
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\supervisor.ps1 -Once -DryRun

param(
  [string]$ConfigPath = (Join-Path $PSScriptRoot 'config.json'),
  [int]$IntervalSeconds = 60,
  [switch]$Once,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$logPath = Join-Path $PSScriptRoot 'supervisor.log'
$sessionLogDir = Join-Path $PSScriptRoot 'sessions'

function Write-Log([string]$Message) {
  $line = "{0} {1}" -f (Get-Date).ToString('yyyy-MM-dd HH:mm:ss'), $Message
  Add-Content -LiteralPath $logPath -Value $line -Encoding utf8
  Write-Host $line
}

function Read-Token([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { throw "token file not found: $Path" }
  return (Get-Content -LiteralPath $Path -Raw).Trim()
}

function Get-ResidentSessions {
  # 只看 resident（常駐），不看 pinned（收藏）：收藏只是置頂，不該在電腦上開進程。
  $response = Invoke-RestMethod -Uri "$script:relayBase/api/sessions?resident=1&limit=200" `
    -Headers @{ authorization = "Bearer $script:token" } -TimeoutSec 15
  return @($response.sessions)
}

function Find-RunningSession([string]$SessionId) {
  # 同一個 session id 已有 pi 進程（不論誰開的）就不要再開一份，避免同檔雙寫。
  $needle = "--session $SessionId"
  foreach ($proc in Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue) {
    if ($proc.CommandLine -and $proc.CommandLine.Contains($needle)) { return $proc.ProcessId }
  }
  return $null
}

function Find-SessionFile([string]$SessionId) {
  # Pi 依「建立 session 时的 cwd」分目录存放（目录名大小写敏感），
  # 索引里的 cwd 不一定相同，所以直接用 id 在整棵 sessions 树里找文件，
  # 再用绝对路径启动，避免 `--session <id>` 找不到。
  $root = Join-Path $env:USERPROFILE '.pi\agent\sessions'
  if (-not (Test-Path -LiteralPath $root)) { return $null }
  $match = Get-ChildItem -LiteralPath $root -Recurse -Filter ("*_" + $SessionId + ".jsonl") -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($null -eq $match) { return $null }
  return $match.FullName
}

function Start-Resident([string]$SessionId, [string]$Cwd) {
  New-Item -ItemType Directory -Force -Path $sessionLogDir | Out-Null
  $sessionLog = Join-Path $sessionLogDir ("{0}.log" -f $SessionId)
  if ((Test-Path -LiteralPath $sessionLog) -and ((Get-Item -LiteralPath $sessionLog).Length -gt 2MB)) {
    Remove-Item -LiteralPath $sessionLog -Force
  }

  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = 'cmd.exe'
  $psi.Arguments = '/c ""' + $script:nodePath + '" "' + $script:launcherPath + '" --session "' + $script:sessionPath + '" --mode rpc >> NUL 2>> "' + $sessionLog + '""'
  $psi.WorkingDirectory = $Cwd
  $psi.UseShellExecute = $false
  $psi.CreateNoWindow = $true
  # 关键：保持 stdin 开启。关闭就会让 Pi 收到 EOF 而结束。
  $psi.RedirectStandardInput = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  return $proc
}

if (-not (Test-Path -LiteralPath $ConfigPath)) { throw "config not found: $ConfigPath" }
$config = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json
$script:relayBase = $config.relayBase.TrimEnd('/')
$script:token = Read-Token $config.tokenFile
$script:nodePath = if ($config.nodePath) { [string]$config.nodePath } else { 'D:\Node.js\node.exe' }
$script:launcherPath = if ($config.launcherPath) { [string]$config.launcherPath } else { 'D:\Pi\agent\bin\pi-launcher.js' }
if (-not (Test-Path -LiteralPath $script:nodePath)) { throw "node not found: $script:nodePath" }
if (-not (Test-Path -LiteralPath $script:launcherPath)) { throw "pi launcher not found: $script:launcherPath" }

# sessionId -> @{ proc = Process; pid = cmd pid; cwd = ... }
$children = @{}

# 單實例：避免登入啟動與手動執行同時跑兩份而重複開會話。
# 用 lock 檔 + Get-Process（不用 CIM：隱藏/無 profile 的 powershell 可能拿不到 WMI）。
$lockPath = Join-Path $PSScriptRoot 'supervisor.lock'
if (Test-Path -LiteralPath $lockPath) {
  $existingPid = (Get-Content -LiteralPath $lockPath -Raw -ErrorAction SilentlyContinue).Trim()
  if ($existingPid -match '^\d+$') {
    $alive = Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue
    if ($null -ne $alive -and $alive.ProcessName -like 'powershell*') {
      Write-Log "another supervisor already running (pid=$existingPid), exit"
      exit 0
    }
  }
}
Set-Content -LiteralPath $lockPath -Value $PID -Encoding ascii

Write-Log "supervisor start (once=$Once dry=$DryRun interval=${IntervalSeconds}s)"

while ($true) {
  try {
    $resident = Get-ResidentSessions
  } catch {
    # relay 暫時不可達時不做任何停機決策，避免把常駐會話全部殺掉。
    Write-Log "relay unreachable: $($_.Exception.Message)"
    if ($Once) { break }
    Start-Sleep -Seconds $IntervalSeconds
    continue
  }

  $residentIds = @($resident | ForEach-Object { [string]$_.sessionId })

  foreach ($session in $resident) {
    $id = [string]$session.sessionId
    $cwd = [string]$session.cwd

    $tracked = $children[$id]
    if ($null -ne $tracked -and -not $tracked.proc.HasExited) { continue }
    if ($null -ne $tracked -and $tracked.proc.HasExited) {
      Write-Log "resident exited $id code=$($tracked.proc.ExitCode)"
      $children.Remove($id)
    }

    if ([bool]$session.online) { continue }
    $existing = Find-RunningSession $id
    if ($null -ne $existing) {
      Write-Log "skip $id (already running pid=$existing)"
      continue
    }
    if (-not $cwd -or -not (Test-Path -LiteralPath $cwd)) {
      Write-Log "skip $id (cwd missing: $cwd)"
      continue
    }
    if ($DryRun) {
      Write-Log "DRY start $id cwd=$cwd"
      continue
    }
    $sessionFile = Find-SessionFile $id
    if ($null -eq $sessionFile) {
      Write-Log "skip $id (session file not found under %USERPROFILE%\.pigent\sessions)"
      continue
    }
    $script:sessionPath = $sessionFile
    try {
      $proc = Start-Resident -SessionId $id -Cwd $cwd
      $children[$id] = @{ proc = $proc; pid = $proc.Id; cwd = $cwd }
      Write-Log "started resident $id cmdPid=$($proc.Id) cwd=$cwd"
    } catch {
      Write-Log "start failed $id : $($_.Exception.Message)"
    }
  }

  # 取消 pin 就停掉（只停本 supervisor 開的）。
  foreach ($id in @($children.Keys)) {
    if ($residentIds -contains $id) { continue }
    $tracked = $children[$id]
    if ($null -ne $tracked -and -not $tracked.proc.HasExited) {
      if ($DryRun) {
        Write-Log "DRY stop $id pid=$($tracked.pid) (no longer resident)"
      } else {
        & taskkill.exe /PID $tracked.pid /T /F 2>&1 | Out-Null
        Write-Log "stopped resident $id pid=$($tracked.pid) (no longer pinned)"
      }
    }
    $children.Remove($id)
  }

  if ($Once) { break }
  Start-Sleep -Seconds $IntervalSeconds
}

if (-not $DryRun) {
  foreach ($id in @($children.Keys)) {
    $tracked = $children[$id]
    if ($null -ne $tracked -and -not $tracked.proc.HasExited) {
      & taskkill.exe /PID $tracked.pid /T /F 2>&1 | Out-Null
    }
  }
}
Remove-Item -LiteralPath $lockPath -Force -ErrorAction SilentlyContinue
Write-Log "supervisor exit"
