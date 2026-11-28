/**
 * Relay 自带的只读管理页（/sessions）。刻意不依赖前端构建：
 * 单个 HTML + 原生 JS，部署时直接由 relay 进程返回，
 * 这样慢速链路上也不必为一个小页面重建整个 PWA 镜像。
 */

export function renderDashboard(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pi Reach · 会话索引</title>
<style>
:root { color-scheme: dark }
* { box-sizing: border-box }
body { margin: 0; padding: 16px; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; background: #0f1115; color: #e6e8ee }
h1 { font-size: 17px; margin: 0 0 4px }
p.hint { margin: 0 0 14px; color: #9aa3b2; font-size: 13px }
.bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px }
input { flex: 1 1 220px; min-width: 0; padding: 9px 11px; border-radius: 9px; border: 1px solid #2a2f3a; background: #161a21; color: inherit; font: inherit }
button { padding: 9px 13px; border-radius: 9px; border: 1px solid #2a2f3a; background: #1d2330; color: inherit; font: inherit; cursor: pointer }
button:hover { background: #242c3b }
button.primary { border-color: #3b6ea8; background: #1b3350 }
.card { border: 1px solid #232936; border-radius: 12px; padding: 11px 12px; margin-bottom: 9px; background: #131720 }
.row { display: flex; gap: 8px; align-items: flex-start; justify-content: space-between }
.name { font-weight: 600 }
.meta { color: #8e97a6; font-size: 12.5px; word-break: break-all }
.id { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #7d8798 }
.dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; background: #48505f }
.dot.on { background: #46c07a }
.pin { font-size: 17px; line-height: 1; padding: 4px 8px }
.pin.on { color: #f2c14e; border-color: #4a3d1c }
.empty, .err { color: #9aa3b2; padding: 18px 0; text-align: center }
.err { color: #ef6b6b }
</style>
</head>
<body>
<h1>Pi Reach 会话索引</h1>
<p class="hint">数据来自 Relay 的 SQLite 索引。填一次管理 token（存在本机浏览器），之后只读展示。</p>
<div class="bar">
  <input id="token" type="password" placeholder="管理 token" autocomplete="off">
  <button id="save" class="primary">保存并读取</button>
  <button id="refresh">刷新</button>
</div>
<div id="list" class="empty">尚未读取</div>
<script>
(function () {
  var TOKEN_KEY = "pi-reach.admin-token";
  var list = document.getElementById("list");
  var tokenInput = document.getElementById("token");
  var saved = localStorage.getItem(TOKEN_KEY) || "";
  if (saved) tokenInput.value = saved;

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ago(ts) {
    if (!ts) return "-";
    var s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return s + " 秒前";
    if (s < 3600) return Math.floor(s / 60) + " 分钟前";
    if (s < 86400) return Math.floor(s / 3600) + " 小时前";
    return Math.floor(s / 86400) + " 天前";
  }
  function auth() { return { authorization: "Bearer " + (localStorage.getItem(TOKEN_KEY) || "") }; }

  function render(sessions) {
    if (!sessions.length) { list.className = "empty"; list.textContent = "还没有会话被索引。启动一个 Pi 会话即可。"; return; }
    list.className = "";
    list.innerHTML = sessions.map(function (s) {
      return '<div class="card" data-id="' + esc(s.sessionId) + '">' +
        '<div class="row"><div><span class="dot' + (s.online ? " on" : "") + '"></span>' +
        '<span class="name">' + esc(s.name || "未命名会话") + '</span></div>' +
        '<button class="pin' + (s.pinned ? " on" : "") + '" data-pin="' + (s.pinned ? "0" : "1") + '">' + (s.pinned ? "★" : "☆") + '</button></div>' +
        '<div class="meta">' + esc(s.cwd || "-") + ' · ' + esc(s.model || "-") + ' · ' + esc(s.lastFrameType || "-") + '</div>' +
        '<div class="meta">' + (s.online ? "在线" : "离线") + ' · ' + ago(s.lastSeen) + '</div>' +
        '<div class="id">' + esc(s.sessionId) + '</div>' +
        '</div>';
    }).join("");
  }

  function load() {
    list.className = "";
    list.textContent = "读取中…";
    fetch("/api/sessions?limit=200", { headers: auth() })
      .then(function (r) { if (r.status === 401) throw new Error("unauthorized"); if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (data) { render(data.sessions || []); })
      .catch(function (err) {
        list.className = "err";
        list.textContent = err.message === "unauthorized" ? "Token 无效或未填写" : "读取失败：" + err.message;
      });
  }

  list.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-pin]");
    if (!button) return;
    var card = button.closest(".card");
    var id = card.getAttribute("data-id");
    var pinned = button.getAttribute("data-pin") === "1";
    button.disabled = true;
    fetch("/api/sessions/" + encodeURIComponent(id) + "/pin", {
      method: "POST",
      headers: Object.assign({ "content-type": "application/json" }, auth()),
      body: JSON.stringify({ pinned: pinned }),
    }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return load(); })
      .catch(function () { button.disabled = false; })
      .then(function () { button.disabled = false; });
  });

  document.getElementById("save").addEventListener("click", function () {
    localStorage.setItem(TOKEN_KEY, tokenInput.value.trim());
    load();
  });
  document.getElementById("refresh").addEventListener("click", load);
  if (saved) load();
  setInterval(function () { if (localStorage.getItem(TOKEN_KEY)) load(); }, 15000);
})();
</script>
</body>
</html>`;
}
