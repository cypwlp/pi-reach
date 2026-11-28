/**
 * Relay 自带的会话索引页（/sessions）。刻意不依赖前端构建：
 * 单个 HTML + 原生 JS，部署时直接由 relay 进程返回。
 *
 * 两种运行方式：
 * 1) 同源模式（推荐）：通过 PWA 网域的 nginx 反代，token 由 nginx 注入，
 *    浏览器完全不接触 token；此时可以直接写 PWA 的 IndexedDB 选中该会话，
 *    然后跳到 /app 继续对话。
 * 2) 直连模式：直接访问 relay 网域时，需要手动填 token；此时无法跨源写 PWA 存储，
 *    只能做索引与 pin/resident 管理。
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
p.hint { margin: 0 0 6px; color: #9aa3b2; font-size: 13px }
p.legend { color: #8e97a6; font-size: 12px; margin: 0 0 12px }
.bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px }
input { flex: 1 1 220px; min-width: 0; padding: 9px 11px; border-radius: 9px; border: 1px solid #2a2f3a; background: #161a21; color: inherit; font: inherit }
button { padding: 9px 13px; border-radius: 9px; border: 1px solid #2a2f3a; background: #1d2330; color: inherit; font: inherit; cursor: pointer }
button:hover { background: #242c3b }
button.primary { border-color: #3b6ea8; background: #1b3350 }
button.go { border-color: #2f6b4a; background: #16352a; color: #8fe0b4 }
.card { border: 1px solid #232936; border-radius: 12px; padding: 11px 12px; margin-bottom: 9px; background: #131720 }
.row { display: flex; gap: 8px; align-items: flex-start; justify-content: space-between }
.name { font-weight: 600 }
.meta { color: #8e97a6; font-size: 12.5px; word-break: break-all }
.id { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #7d8798 }
.dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; background: #48505f }
.dot.on { background: #46c07a }
.actions { display: flex; gap: 6px; flex: 0 0 auto; align-items: center }
.flag { font-size: 15px; line-height: 1; padding: 5px 9px; border-radius: 9px }
.flag.pinned.on { color: #f2c14e; border-color: #4a3d1c }
.flag.resident.on { color: #46c07a; border-color: #1f4a31 }
.badge { display: inline-block; font-size: 11px; padding: 1px 6px; border-radius: 6px; margin-left: 6px; border: 1px solid #1f4a31; color: #46c07a }
.empty, .err { color: #9aa3b2; padding: 18px 0; text-align: center }
.err { color: #ef6b6b }
</style>
</head>
<body>
<h1>Pi Reach 会话索引</h1>
<p class="hint" id="modeHint">读取中…</p>
<p class="legend">★ 收藏 = 只置顶 · ● 常驻 = 电脑上保活（关掉窗口也在线）· 打开对话 = 手机直接进这个会话</p>
<div class="bar" id="tokenBar" style="display:none">
  <input id="token" type="password" placeholder="管理 token（直连 relay 时才需要）" autocomplete="off" spellcheck="false">
  <button id="save" class="primary">保存并读取</button>
  <button id="reveal">显示</button>
</div>
<div class="bar">
  <button id="refresh">刷新</button>
  <button id="openApp">打开 Pi Reach</button>
</div>
<div id="list" class="empty">尚未读取</div>
<script>
(function () {
  var TOKEN_KEY = "pi-reach.admin-token";
  var list = document.getElementById("list");
  var tokenBar = document.getElementById("tokenBar");
  var tokenInput = document.getElementById("token");
  var modeHint = document.getElementById("modeHint");
  var mode = "unknown"; // same-origin | token

  var hashMatch = /(?:^|[#&])t=([0-9a-fA-F]{16,})/.exec(location.hash || "");
  if (hashMatch) {
    localStorage.setItem(TOKEN_KEY, hashMatch[1]);
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  }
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
  function authHeaders() {
    return mode === "token" ? { authorization: "Bearer " + (localStorage.getItem(TOKEN_KEY) || "") } : {};
  }

  function render(sessions) {
    if (!sessions.length) { list.className = "empty"; list.textContent = "还没有会话被索引。启动一个 Pi 会话即可。"; return; }
    list.className = "";
    list.innerHTML = sessions.map(function (s) {
      var open = mode === "same-origin" && s.online
        ? '<button class="go" data-open="' + esc(s.sessionId) + '">打开对话</button>'
        : "";
      return '<div class="card" data-id="' + esc(s.sessionId) + '" data-device="' + esc(s.deviceId) + '" data-endpoint="' + esc(s.endpointId) + '">' +
        '<div class="row"><div><span class="dot' + (s.online ? " on" : "") + '"></span>' +
        '<span class="name">' + esc(s.name || "未命名会话") + '</span>' +
        (s.resident ? '<span class="badge">常驻</span>' : '') + '</div>' +
        '<div class="actions">' +
        '<button class="flag pinned' + (s.pinned ? " on" : "") + '" data-flag="pinned" data-next="' + (s.pinned ? "0" : "1") + '" title="收藏">' + (s.pinned ? "★" : "☆") + '</button>' +
        '<button class="flag resident' + (s.resident ? " on" : "") + '" data-flag="resident" data-next="' + (s.resident ? "0" : "1") + '" title="常驻">' + (s.resident ? "●" : "○") + '</button>' +
        '</div></div>' +
        '<div class="meta">' + esc(s.cwd || "-") + ' · ' + esc(s.model || "-") + '</div>' +
        '<div class="meta">' + (s.online ? "在线" : "离线") + ' · ' + ago(s.lastSeen) + '</div>' +
        '<div class="id">' + esc(s.sessionId) + '</div>' +
        (open ? '<div class="bar" style="margin:9px 0 0">' + open + '</div>' : "") +
        '</div>';
    }).join("");
  }

  function load() {
    list.className = "";
    list.textContent = "读取中…";
    fetch("/api/sessions?limit=200", { headers: authHeaders() })
      .then(function (r) {
        if (r.ok) {
          if (mode !== "token") {
            mode = mode === "unknown" ? "same-origin" : mode;
          }
          if (mode === "token" && saved) { /* keep */ }
          return r.json();
        }
        if (r.status === 401) throw new Error("unauthorized");
        throw new Error("http " + r.status);
      })
      .then(function (data) { render(data.sessions || []); })
      .catch(function (err) {
        if (err.message === "unauthorized") {
          mode = "token";
          tokenBar.style.display = "";
          modeHint.textContent = "需要管理 token（直连 relay 模式）。同源模式下由 nginx 注入，不需要手填。";
          var typed = (localStorage.getItem(TOKEN_KEY) || "").length;
          list.className = "err";
          list.textContent = typed === 0 ? "请填 token。" : "Token 不正确（长度 " + typed + "，应为 48 个十六进制字符）。";
        } else {
          list.className = "err";
          list.textContent = "读取失败：" + err.message;
        }
      });
  }

  function probeMode() {
    fetch("/api/sessions?limit=1")
      .then(function (r) {
        if (r.ok) {
          mode = "same-origin";
          tokenBar.style.display = "none";
          modeHint.textContent = "已通过网域验证（nginx 注入 token），本页不保存任何凭证。";
          load();
        } else {
          mode = "token";
          tokenBar.style.display = "";
          modeHint.textContent = "此地址是直连 relay，需要管理 token。";
          load();
        }
      })
      .catch(function () {
        mode = "token";
        tokenBar.style.display = "";
        modeHint.textContent = "无法探测同源 API，改用 token 模式。";
        load();
      });
  }

  // ---- 同源模式：写 PWA 的 IndexedDB，把该会话设为当前选中的 Pi ----
  function openPwaDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open("pi-reach");
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("db open failed")); };
    });
  }
  function readAll(db, store) {
    return new Promise(function (resolve, reject) {
      if (db.objectStoreNames.contains(store) === false) { resolve([]); return; }
      var tx = db.transaction(store, "readonly");
      var req = tx.objectStore(store).getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function writeAll(db, store, records) {
    return new Promise(function (resolve, reject) {
      if (db.objectStoreNames.contains(store) === false) { reject(new Error("no " + store + " store")); return; }
      var tx = db.transaction(store, "readwrite");
      var os = tx.objectStore(store);
      records.forEach(function (record) { os.put(record); });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  }

  // 免配对：把「这台浏览器」的身分直接授权给该电脑，PWA 不必再输入配对码。
  function authorizeBrowser(deviceId) {
    return openPwaDb().then(function (db) {
      return readAll(db, "identities").then(function (identities) {
        var owner = null;
        for (var i = 0; i < identities.length; i++) {
          if (identities[i] && identities[i].id === "owner") { owner = identities[i]; break; }
        }
        if (!owner || !owner.publicKey) {
          db.close();
          return { ok: false, reason: "no-identity" };
        }
        return readAll(db, "devices").then(function (devices) {
          var record = null;
          for (var j = 0; j < devices.length; j++) {
            if (devices[j] && devices[j].deviceId === deviceId) { record = devices[j]; break; }
          }
          var ensure = record
            ? Promise.resolve(record)
            : writeAll(db, "devices", [{
                id: encodeURIComponent(deviceId),
                deviceId: deviceId,
                relayUrl: "wss://pr-relay.cypilu.cloud:8443",
                pairedAt: new Date().toISOString(),
              }]).then(function () {
                return { id: encodeURIComponent(deviceId) };
              });
          return ensure.then(function (rec) {
            return fetch("/api/owners/grant", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ deviceId: deviceId, ownerId: owner.publicKey }),
            }).then(function (r) {
              db.close();
              if (!r.ok) return { ok: false, reason: "grant-http-" + r.status };
              return { ok: true, deviceRecordId: rec.id, ownerId: owner.publicKey };
            });
          });
        });
      });
    });
  }

  function openConversation(card) {
    var deviceId = card.getAttribute("data-device");
    var endpointId = card.getAttribute("data-endpoint");
    if (!deviceId || !endpointId) return;
    authorizeBrowser(deviceId).then(function (result) {
      if (!result.ok) {
        if (result.reason === "no-identity") {
          alert("这台浏览器还没建立 Pi Reach 身分。请先打开一次 /app（会让它生成身分），再回来点「打开对话」。");
        } else {
          alert("授权失败：" + result.reason);
        }
        return;
      }
      return openPwaDb().then(function (db) {
        return writeAll(db, "settings", [
          { key: "active_device", value: result.deviceRecordId },
          { key: "active_endpoint:" + result.deviceRecordId, value: endpointId },
        ]).then(function () { db.close(); location.href = "/app"; });
      });
    }).catch(function (err) {
      alert("无法写入 Pi Reach 本地库：" + err.message);
    });
  }

  list.addEventListener("click", function (event) {
    var openButton = event.target.closest("button[data-open]");
    if (openButton) {
      openConversation(openButton.closest(".card"));
      return;
    }
    var button = event.target.closest("button[data-flag]");
    if (!button) return;
    var card = button.closest(".card");
    var id = card.getAttribute("data-id");
    var flag = button.getAttribute("data-flag");
    var value = button.getAttribute("data-next") === "1";
    var payload = {};
    payload[flag] = value;
    button.disabled = true;
    fetch("/api/sessions/" + encodeURIComponent(id) + "/" + (flag === "resident" ? "resident" : "pin"), {
      method: "POST",
      headers: Object.assign({ "content-type": "application/json" }, authHeaders()),
      body: JSON.stringify(payload),
    }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return load(); })
      .catch(function () { button.disabled = false; })
      .then(function () { button.disabled = false; });
  });

  document.getElementById("save").addEventListener("click", function () {
    localStorage.setItem(TOKEN_KEY, tokenInput.value.trim());
    load();
  });
  document.getElementById("reveal").addEventListener("click", function () {
    var showing = tokenInput.type === "text";
    tokenInput.type = showing ? "password" : "text";
    this.textContent = showing ? "显示" : "隐藏";
  });
  document.getElementById("refresh").addEventListener("click", load);
  document.getElementById("openApp").addEventListener("click", function () { location.href = "/app"; });

  probeMode();
  setInterval(function () { if (mode !== "unknown") load(); }, 15000);
})();
</script>
</body>
</html>`;
}
