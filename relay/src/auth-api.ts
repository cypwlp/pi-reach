import { createHash, createHmac, generateKeyPairSync, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import { generateTotpSecret, otpauthUrl, verifyTotp } from "./totp.js";
import type { RelayStore } from "./store.js";

/**
 * 账号登录（密码 + TOTP）。登录成功后：
 * 1) 发 HttpOnly 会话 Cookie；
 * 2) 把当前浏览器的 Owner 公钥登记到该账号，并对索引里所有电脑下发 owner_grant
 *    —— 这样就不需要扫码配对了。
 */

/**
 * 在服务端生成 Owner 金钥：很多内建浏览器（微信 XWEB、旧 WebView）没有
 * WebCrypto Ed25519，页内无法建身分。服务端生成并随登录返回，客户端只负责存储。
 * 密钥经 TLS 传输，与「Relay 可读明文」的既有信任模型一致。
 */
export function generateOwnerKeypair(): { publicKey: string; secretKey: string } {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const spki = publicKey.export({ format: "der", type: "spki" });
  const pkcs8 = privateKey.export({ format: "der", type: "pkcs8" });
  return {
    publicKey: spki.subarray(spki.length - 32).toString("base64"),
    secretKey: pkcs8.subarray(pkcs8.length - 32).toString("base64"),
  };
}

export const AUTH_COOKIE = "pi_auth";
export const AUTH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

export type AuthApiConfig = {
  store: RelayStore;
  /** 对某台电脑下发 owner 授权，返回送达的 endpoint 数。 */
  grantOwner: (deviceId: string, ownerId: string) => number;
  now?: () => number;
};

export type AuthApi = { handle(request: IncomingMessage, response: ServerResponse): boolean };

const attempts = new Map<string, { count: number; resetAt: number }>();

export function createAuthApi(config: AuthApiConfig): AuthApi {
  const now = config.now ?? Date.now;

  return {
    handle(request, response) {
      const path = pathname(request.url);

      if (path === "/api/auth/me") {
        const username = currentUser(request, config, now());
        respond(response, username === undefined ? 401 : 200, username === undefined ? { error: "unauthorized" } : { username });
        return true;
      }

      if (path === "/api/auth/logout") {
        if (request.method !== "POST") { respond(response, 405, { error: "method_not_allowed" }); return true; }
        const token = readCookie(request, AUTH_COOKIE);
        if (token !== undefined) config.store.deleteAuthSession(hashToken(token));
        respond(response, 200, { ok: true }, { "set-cookie": clearCookie() });
        return true;
      }

      if (path === "/api/auth/quick") {
        if (request.method !== "POST") { respond(response, 405, { error: "method_not_allowed" }); return true; }
        void readJson(request).then((body) => {
          const record = body !== null && typeof body === "object" ? body as Record<string, unknown> : {};
          const token = typeof record.token === "string" ? record.token : "";
          const provided = canonicalOwnerId(typeof record.ownerId === "string" ? record.ownerId : "");
          const generated = provided === undefined && record.generate === true ? generateOwnerKeypair() : undefined;
          const canonicalOwner = provided ?? canonicalOwnerId(generated?.publicKey ?? "");
          if (canonicalOwner === undefined || token === "") { respond(response, 400, { error: "invalid_request" }); return; }
          const user = config.store.listAuthUsers()[0];
          const secret = (process.env.PI_REACH_QUICK_SECRET ?? "").trim();
          if (user === undefined || secret === "" || !verifyQuickToken(secret, token, now())) {
            respond(response, 401, { error: "invalid_ticket" });
            return;
          }
          const issuedAt = now();
          const sessionToken = randomBytes(32).toString("hex");
          config.store.createAuthSession(hashToken(sessionToken), user, issuedAt, issuedAt + AUTH_TTL_MS);
          config.store.purgeAuthSessions(issuedAt);
          const devices = config.store.listDeviceIds();
          for (const deviceId of devices) {
            config.store.addGrant(deviceId, canonicalOwner, issuedAt);
            config.grantOwner(deviceId, canonicalOwner);
          }
          respond(response, 200, { ok: true, username: user, devices, ...(generated ? { keyPair: generated } : {}) }, {
            "set-cookie": `${AUTH_COOKIE}=${sessionToken}; Path=/; Max-Age=${Math.floor(AUTH_TTL_MS / 1000)}; HttpOnly; Secure; SameSite=Lax`,
          });
        }).catch(() => respond(response, 400, { error: "invalid_body" }));
        return true;
      }

      if (path === "/api/auth/login") {
        if (request.method !== "POST") { respond(response, 405, { error: "method_not_allowed" }); return true; }
        const ip = clientIp(request);
        if (rateLimited(ip, now())) { respond(response, 429, { error: "rate_limited" }); return true; }

        void readJson(request).then((body) => {
          const record = body !== null && typeof body === "object" ? body as Record<string, unknown> : {};
          const username = typeof record.username === "string" ? record.username.trim() : "";
          const password = typeof record.password === "string" ? record.password : "";
          const totp = typeof record.totp === "string" ? record.totp : "";
          const ownerId = typeof record.ownerId === "string" ? record.ownerId : "";
          const wantGenerate = record.generate === true;

          // TOTP 可以暂时关闭（PI_REACH_AUTH_TOTP_OPTIONAL=1）：留空即只校验密码。
          const totpOptional = (process.env.PI_REACH_AUTH_TOTP_OPTIONAL ?? "") === "1";
          if (username === "" || password === "") {
            respond(response, 400, { error: "invalid_request" });
            return;
          }
          if (totp !== "" && !/^\d{6}$/.test(totp)) {
            respond(response, 400, { error: "invalid_request" });
            return;
          }
          if (totp === "" && !totpOptional) {
            respond(response, 400, { error: "totp_required" });
            return;
          }
          // 浏览器可能给 base64url（PWA 就是这样存身份），统一规范化成标准 base64。
          const provided = canonicalOwnerId(ownerId);
          const generated = provided === undefined && wantGenerate ? generateOwnerKeypair() : undefined;
          const canonicalOwner = provided ?? canonicalOwnerId(generated?.publicKey ?? "");
          if (canonicalOwner === undefined) {
            respond(response, 400, { error: "invalid_owner" });
            return;
          }
          const user = config.store.getUser(username);
          const totpOk = user === undefined ? false : totp === "" ? totpOptional : verifyTotp(user.totpSecret, totp, now());
          if (user === undefined || !verifyPassword(password, user.salt, user.hash) || !totpOk) {
            recordAttempt(ip, now());
            respond(response, 401, { error: "invalid_credentials" });
            return;
          }

          const token = randomBytes(32).toString("hex");
          const issuedAt = now();
          config.store.createAuthSession(hashToken(token), username, issuedAt, issuedAt + AUTH_TTL_MS);
          config.store.purgeAuthSessions(issuedAt);

          // 登录即授权：把这台浏览器登记给所有已索引过的电脑。
          const devices = config.store.listDeviceIds();
          for (const deviceId of devices) {
            config.store.addGrant(deviceId, canonicalOwner, issuedAt);
            config.grantOwner(deviceId, canonicalOwner);
          }

          respond(response, 200, { ok: true, username, devices, ...(generated ? { keyPair: generated } : {}) }, {
            "set-cookie": `${AUTH_COOKIE}=${token}; Path=/; Max-Age=${Math.floor(AUTH_TTL_MS / 1000)}; HttpOnly; Secure; SameSite=Lax`,
          });
        }).catch(() => respond(response, 400, { error: "invalid_body" }));
        return true;
      }

      return false;
    },
  };
}

export function currentUser(request: IncomingMessage, config: AuthApiConfig, nowMs: number): string | undefined {
  const token = readCookie(request, AUTH_COOKIE);
  if (token === undefined) return undefined;
  return config.store.resolveAuthSession(hashToken(token), nowMs)?.username;
}

export function hasAuthCookie(request: IncomingMessage): boolean {
  return readCookie(request, AUTH_COOKIE) !== undefined;
}

/** 首次启动用环境变量播种账号；没有配置就跳过。返回用于扫码的 otpauth 链接。 */
export function bootstrapAccount(store: RelayStore, env: NodeJS.ProcessEnv, now: number): { username: string; created: boolean; totpSecret?: string; otpauth?: string } | undefined {
  const username = (env.PI_REACH_AUTH_USER ?? "").trim();
  const password = env.PI_REACH_AUTH_PASSWORD ?? "";
  if (username === "" || password.length < 8) return undefined;

  const existing = store.getUser(username);
  const envSecret = (env.PI_REACH_AUTH_TOTP ?? "").trim().toUpperCase();
  const secret = envSecret !== "" ? envSecret : existing?.totpSecret ?? generateTotpSecret((size) => randomBytes(size));
  const salt = randomBytes(16).toString("base64");
  store.upsertUser({ username, salt, hash: hashPassword(password, salt), totpSecret: secret }, now);
  return {
    username,
    created: existing === undefined,
    ...(existing === undefined || envSecret !== "" ? { totpSecret: secret, otpauth: otpauthUrl("Pi Reach", username, secret) } : {}),
  };
}

/** 接受标准/URL-safe base64（可无 padding），只返回 32 字节公钥的标准形式。 */
export function canonicalOwnerId(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (trimmed === "" || /[^A-Za-z0-9+/_=-]/.test(trimmed)) return undefined;
  const normalized = trimmed.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const bytes = Buffer.from(padded, "base64");
  if (bytes.length !== 32) return undefined;
  const canonical = bytes.toString("base64");
  return canonical === padded ? canonical : undefined;
}

/** 短期票据：`<expMs>.<hmac>`，用于「一键登录」链接，不需要数据库。 */
export function issueQuickToken(secret: string, ttlMs: number, nowMs: number = Date.now()): string {
  const exp = nowMs + ttlMs;
  return `${exp}.${signQuick(secret, exp)}`;
}

export function verifyQuickToken(secret: string, token: string, nowMs: number = Date.now()): boolean {
  const [expRaw, signature] = token.split(".");
  if (expRaw === undefined || signature === undefined || !/^\d{10,16}$/.test(expRaw)) return false;
  const exp = Number(expRaw);
  if (!Number.isSafeInteger(exp) || exp <= nowMs) return false;
  const expected = Buffer.from(signQuick(secret, exp), "utf8");
  const actual = Buffer.from(signature, "utf8");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function signQuick(secret: string, exp: number): string {
  return createHmac("sha256", secret).update(`quick:${exp}`).digest("hex");
}

export function hashPassword(password: string, salt: string): string {
  return scryptSync(password, Buffer.from(salt, "base64"), 32).toString("base64");
}

export function verifyPassword(password: string, salt: string, expected: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), "base64");
  const target = Buffer.from(expected, "base64");
  return actual.length === target.length && timingSafeEqual(actual, target);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function readCookie(request: IncomingMessage, name: string): string | undefined {
  const raw = request.headers.cookie;
  if (typeof raw !== "string") return undefined;
  for (const part of raw.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() !== name) continue;
    const value = part.slice(index + 1).trim();
    return /^[0-9a-f]{64}$/.test(value) ? value : undefined;
  }
  return undefined;
}

function clearCookie(): string {
  return `${AUTH_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function clientIp(request: IncomingMessage): string {
  const forwarded = request.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === "string" && raw.length > 0) return raw.split(",")[0]?.trim() ?? "unknown";
  return request.socket.remoteAddress ?? "unknown";
}

function rateLimited(ip: string, nowMs: number): boolean {
  const entry = attempts.get(ip);
  if (entry === undefined) return false;
  if (nowMs >= entry.resetAt) { attempts.delete(ip); return false; }
  return entry.count >= LOGIN_MAX_ATTEMPTS;
}

function recordAttempt(ip: string, nowMs: number): void {
  const entry = attempts.get(ip);
  if (entry === undefined || nowMs >= entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: nowMs + LOGIN_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function readJson(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.byteLength;
      if (size > 4096) { request.destroy(); reject(new Error("too large")); return; }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try { resolve(chunks.length === 0 ? null : JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch (error) { reject(error); }
    });
    request.on("error", reject);
  });
}

function respond(response: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": String(Buffer.byteLength(payload)),
    "cache-control": "no-store",
    ...headers,
  });
  response.end(payload);
}

function pathname(url: string | undefined): string | undefined {
  try { return new URL(url ?? "", "http://relay.invalid").pathname; } catch { return undefined; }
}
