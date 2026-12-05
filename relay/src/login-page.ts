/**
 * 登录页（/login）。与 PWA 同源，所以登录成功后可以：
 *   1) 直接在浏览器本地库生成/复用 Owner 身份；
 *   2) 把索引里的每台电脑登记成「已配对设备」；
 *   3) 跳转 /app 直接对话。
 * 这样账号密码就完全取代了扫码配对。
 */
export function renderLogin(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pi Reach · 登录</title>
<style>
:root { color-scheme: dark }
* { box-sizing: border-box }
body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; background: #0f1115; color: #e6e8ee; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif }
form { width: 100%; max-width: 340px; border: 1px solid #232936; border-radius: 14px; padding: 20px; background: #131720 }
h1 { font-size: 17px; margin: 0 0 4px }
p { color: #9aa3b2; font-size: 13px; margin: 0 0 16px }
label { display: block; font-size: 12.5px; color: #8e97a6; margin: 12px 0 5px }
input { width: 100%; padding: 11px 12px; border-radius: 10px; border: 1px solid #2a2f3a; background: #161a21; color: inherit; font: inherit }
input:focus { outline: 2px solid #3b6ea8; outline-offset: 1px }
.field { display: flex; gap: 6px; align-items: stretch }
.field input { flex: 1 1 auto; min-width: 0 }
button.ghost { width: auto; margin: 0; padding: 0 10px; border-radius: 10px; border: 1px solid #2a2f3a; background: #1d2330; font-size: 13px }
button.ghost:hover { background: #242c3b }
button { width: 100%; margin-top: 18px; padding: 12px; border-radius: 10px; border: 1px solid #3b6ea8; background: #1b3350; color: inherit; font: inherit; cursor: pointer }
button:disabled { opacity: .6 }
.msg { margin-top: 12px; font-size: 13px; min-height: 20px }
.msg.err { color: #ef6b6b }
.msg.ok { color: #46c07a }
#totp { letter-spacing: .35em; font-variant-numeric: tabular-nums }
</style>
</head>
<body>
<form id="f" method="post" action="">
  <h1>Pi Reach 登录</h1>
  <p>登录后会自动授权这台浏览器，不需要再扫码配对。若还没绑定验证器，验证码留空即可。</p>
  <label for="u">账号</label>
  <input id="u" name="username" autocomplete="username" autocapitalize="none" required>
  <label for="p">密码</label>
  <div class="field">
    <input id="p" name="password" type="password" autocomplete="current-password" required>
    <button type="button" id="reveal" class="ghost">显示</button>
    <button type="button" id="paste" class="ghost">粘贴</button>
  </div>
  <label for="t">验证码（已启用 TOTP 时填写，否则留空）</label>
  <input id="totp" name="totp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="可留空">
  <button id="go" type="submit">登录</button>
  <div class="msg" id="msg"></div>
</form>
<script>
(function () {
  var form = document.getElementById("f");
  var button = document.getElementById("go");
  var message = document.getElementById("msg");

  function setMsg(text, kind) {
    message.textContent = text || "";
    message.className = "msg" + (kind ? " " + kind : "");
  }
  function b64(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return btoa(out);
  }
  // PWA 用 URL-safe 无 padding 存储身分，标准 base64 会让它解码失败。
  function toB64Url(bytes) { return b64(bytes).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, ""); }
  function toStd(value) {
    var s = String(value).replace(/-/g, "+").replace(/_/g, "/");
    return s + "=".repeat((4 - (s.length % 4)) % 4);
  }
  function decodeAny(value) {
    var raw = atob(toStd(value));
    var bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  }
  function isUrlSafe(value) { return typeof value === "string" && !/[+/=]/.test(value); }
  function openDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open("pi-reach");
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("identities")) db.createObjectStore("identities", { keyPath: "id" }).createIndex("publicKey", "publicKey");
        if (!db.objectStoreNames.contains("devices")) {
          var devices = db.createObjectStore("devices", { keyPath: "id" });
          devices.createIndex("deviceId", "deviceId");
          devices.createIndex("relayUrl", "relayUrl");
          devices.createIndex("pairedAt", "pairedAt");
        }
        if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("db")); };
    });
  }
  function getAll(db, store) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(store, "readonly");
      var req = tx.objectStore(store).getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function putAll(db, store, records) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(store, "readwrite");
      var os = tx.objectStore(store);
      records.forEach(function (r) { os.put(r); });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  }
  function readIdentity(db) {
    return getAll(db, "identities").then(function (rows) {
      for (var i = 0; i < rows.length; i++) {
        if (!rows[i] || rows[i].id !== "owner") continue;
        var existing = rows[i];
        if (isUrlSafe(existing.publicKey) && isUrlSafe(existing.secretKey)) return existing;
        var fixed = {
          id: "owner",
          publicKey: toB64Url(decodeAny(existing.publicKey)),
          secretKey: toB64Url(decodeAny(existing.secretKey)),
          createdAt: existing.createdAt || Date.now(),
        };
        return putAll(db, "identities", [fixed]).then(function () { return fixed; });
      }
      return null;
    });
  }
  function storeKeyPair(db, keyPair) {
    return putAll(db, "identities", [{
      id: "owner",
      publicKey: toB64Url(decodeAny(keyPair.publicKey)),
      secretKey: toB64Url(decodeAny(keyPair.secretKey)),
      createdAt: Date.now(),
    }]);
  }

  // 微信/XWEB 等内建浏览器禁止在 type=password 上长按粘贴；
  // 切成 text 后就能正常粘贴，粘贴完可以再切回隐藏。
  document.getElementById("reveal").addEventListener("click", function () {
    var input = document.getElementById("p");
    var showing = input.type === "text";
    input.type = showing ? "password" : "text";
    this.textContent = showing ? "显示" : "隐藏";
  });
  document.getElementById("paste").addEventListener("click", function () {
    var input = document.getElementById("p");
    var fail = function () {
      input.type = "text";
      setMsg("已切換為明文：請長按密碼框粘貼，貼完可按「隱藏」。", "");
      input.focus();
    };
    if (!navigator.clipboard || !navigator.clipboard.readText) { fail(); return; }
    navigator.clipboard.readText().then(function (text) {
      if (!text) { fail(); return; }
      input.type = "text";
      input.value = text.trim();
      setMsg("已粘貼（內容顯示中，記得按「隱藏」）。", "ok");
    }).catch(fail);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    button.disabled = true;
    setMsg("登录中…");
    var db = null;
    openDb().then(function (opened) {
      db = opened;
      return readIdentity(db);
    }).then(function (identity) {
      var payload = {
        username: document.getElementById("u").value.trim(),
        password: document.getElementById("p").value,
        totp: document.getElementById("totp").value,
      };
      if (identity) payload.ownerId = toStd(identity.publicKey);
      else payload.generate = true;
      return fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }).then(function (r) { return r.json().then(function (body) { return { status: r.status, body: body }; }); });
    }).then(function (result) {
      if (result.status !== 200) {
        var reason = result.body && result.body.error;
        var text = reason === "invalid_credentials" ? "账号、密码或验证码不正确"
          : reason === "rate_limited" ? "尝试次数过多，请 5 分钟后再试"
          : "登录失败（" + (reason || result.status) + "）";
        throw new Error(text);
      }
      var devices = result.body.devices || [];
      var now = new Date().toISOString();
      var seed = result.body.keyPair ? storeKeyPair(db, result.body.keyPair) : Promise.resolve();
      return seed.then(function () { return putAll(db, "devices", devices.map(function (deviceId) {
        return { id: encodeURIComponent(deviceId), deviceId: deviceId, relayUrl: "wss://pr-relay.cypilu.cloud:8443", pairedAt: now };
      })); }).then(function () {
        db.close();
        setMsg("登录成功，正在进入…", "ok");
        location.href = "/app";
      });
    }).catch(function (error) {
      if (db) { try { db.close(); } catch (e) {} }
      setMsg(error.message || "登录失败", "err");
      button.disabled = false;
    });
  });
})();
</script>
</body>
</html>`;
}

/**
 * 一键登录页（/quick?k=<ticket>）：不需要输入任何东西。
 * 票据有效期内打开即完成登录 + 授权 + 跳转，适合内建浏览器无法粘贴/弹窗的场景。
 */
export function renderQuick(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pi Reach · 一鍵登入</title>
<style>
:root { color-scheme: dark }
body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0f1115; color: #e6e8ee; font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 24px }
.box { max-width: 320px; text-align: center }
h1 { font-size: 17px; margin: 0 0 10px }
p { color: #9aa3b2; font-size: 13px; margin: 0 }
a.go { display: inline-block; margin-top: 16px; padding: 11px 16px; border-radius: 10px; border: 1px solid #3b6ea8; background: #1b3350; color: inherit; text-decoration: none }
.err { color: #ef6b6b }
.ok { color: #46c07a }
</style>
</head>
<body>
<div class="box">
  <h1>Pi Reach</h1>
  <p id="m">正在登入…</p>
</div>
<script>
(function () {
  var message = document.getElementById("m");
  function say(text, kind) { message.textContent = text; message.className = kind || ""; }
  function addAppLink() {
    var a = document.createElement("a");
    a.className = "go";
    a.href = "/app";
    a.textContent = "開啟 Pi Reach";
    message.appendChild(document.createElement("br"));
    message.appendChild(a);
  }
  function b64(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return btoa(out);
  }
  function b64url(bytes) {
    var out = b64(bytes).split("+").join("-").split("/").join("_");
    while (out.slice(-1) === "=") out = out.slice(0, -1);
    return out;
  }
  function std(value) {
    var out = String(value).split("-").join("+").split("_").join("/");
    while (out.length % 4 !== 0) out += "=";
    return out;
  }
  function bytes(value) {
    var raw = atob(std(value));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function openDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open("pi-reach");
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; reject(new Error("IndexedDB 逾時")); } }, 4000);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("identities")) db.createObjectStore("identities", { keyPath: "id" }).createIndex("publicKey", "publicKey");
        if (!db.objectStoreNames.contains("devices")) {
          var devices = db.createObjectStore("devices", { keyPath: "id" });
          devices.createIndex("deviceId", "deviceId");
          devices.createIndex("relayUrl", "relayUrl");
          devices.createIndex("pairedAt", "pairedAt");
        }
        if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
      };
      req.onsuccess = function () { if (settled) return; settled = true; clearTimeout(timer); resolve(req.result); };
      req.onerror = function () { if (settled) return; settled = true; clearTimeout(timer); reject(req.error || new Error("IndexedDB 失敗")); };
      req.onblocked = function () { if (settled) return; settled = true; clearTimeout(timer); reject(new Error("IndexedDB 被封鎖")); };
    });
  }
  function getAll(db, store) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(store, "readonly");
      var req = tx.objectStore(store).getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function putAll(db, store, records) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(store, "readwrite");
      var os = tx.objectStore(store);
      records.forEach(function (r) { os.put(r); });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  }

  var ticket = "";
  var parts = (location.search || "").slice(1).split("&");
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].indexOf("k=") === 0) ticket = decodeURIComponent(parts[i].slice(2));
  }
  if (!ticket) { say("連結缺少票據，請重新產生。", "err"); return; }

  var db = null;
  openDb().then(function (opened) {
    db = opened;
    return getAll(db, "identities");
  }).then(function (rows) {
    var identity = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i] && rows[i].id === "owner" && rows[i].publicKey && rows[i].secretKey) identity = rows[i];
    }
    var payload = { token: ticket };
    if (identity) payload.ownerId = std(identity.publicKey);
    else payload.generate = true;
    return fetch("/api/auth/quick", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }).then(function (r) {
      return r.json().then(function (body) { return { status: r.status, body: body }; });
    });
  }).then(function (result) {
    if (result.status !== 200) {
      throw new Error(result.body && result.body.error === "invalid_ticket" ? "票據過期或無效，請重新產生" : "登入失敗（" + result.status + "）");
    }
    var devices = result.body.devices || [];
    var now = new Date().toISOString();
    var seed = result.body.keyPair
      ? putAll(db, "identities", [{ id: "owner", publicKey: b64url(bytes(result.body.keyPair.publicKey)), secretKey: b64url(bytes(result.body.keyPair.secretKey)), createdAt: Date.now() }])
      : Promise.resolve();
    return seed.then(function () {
      return putAll(db, "devices", devices.map(function (deviceId) {
        return { id: encodeURIComponent(deviceId), deviceId: deviceId, relayUrl: "wss://pr-relay.cypilu.cloud:8443", pairedAt: now };
      }));
    }).then(function () {
      db.close();
      say("登入成功，正在進入…", "ok");
      location.href = "/app";
    });
  }).catch(function (error) {
    if (db) { try { db.close(); } catch (e) {} }
    say(error && error.message ? error.message : "登入失敗", "err");
    addAppLink();
  });
})();
</script>
</body>
</html>`;
}
