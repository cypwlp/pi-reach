import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { bootstrapAccount, canonicalOwnerId, generateOwnerKeypair, hashPassword, issueQuickToken, verifyPassword, verifyQuickToken } from "./auth-api.js";
import { startRelay, type RelayHandle } from "./server.js";
import { openRelayStore, type RelayStore } from "./store.js";
import { decodeBase32, generateTotpSecret, otpauthUrl, totpCode, verifyTotp } from "./totp.js";

const TOKEN = "test-admin-token-0123456789";
const PASSWORD = "correct-horse-battery";
// RFC 6238 附录 B 的 SHA1 种子（ASCII "12345678901234567890"）的 base32。
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
const handles: Array<{ relay: RelayHandle; store: RelayStore; dir: string }> = [];

afterEach(async () => {
  while (handles.length > 0) {
    const entry = handles.pop();
    if (entry === undefined) continue;
    await entry.relay.close();
    entry.store.close();
    rmSync(entry.dir, { recursive: true, force: true });
  }
});

describe("totp", () => {
  it("decodes base32 and matches the RFC 6238 SHA1 vector", () => {
    expect(decodeBase32(RFC_SECRET).toString("ascii")).toBe("12345678901234567890");
    expect(totpCode(RFC_SECRET, 59_000)).toBe("287082");
    expect(verifyTotp(RFC_SECRET, "287082", 59_000)).toBe(true);
    expect(verifyTotp(RFC_SECRET, "287082", 89_000)).toBe(true); // +1 step drift
    expect(verifyTotp(RFC_SECRET, "000000", 59_000)).toBe(false);
    expect(verifyTotp(RFC_SECRET, "28708", 59_000)).toBe(false);
  });

  it("generates sector-length secrets and a scannable otpauth url", () => {
    const secret = generateTotpSecret((size) => Buffer.alloc(size, 7));
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(otpauthUrl("Pi Reach", "pi", secret)).toContain("otpauth://totp/Pi%20Reach%3Api?secret=");
  });
});

describe("password hashing", () => {
  it("verifies only the original password", () => {
    const salt = Buffer.from("0123456789abcdef", "utf8").toString("base64");
    const hash = hashPassword(PASSWORD, salt);
    expect(verifyPassword(PASSWORD, salt, hash)).toBe(true);
    expect(verifyPassword(`${PASSWORD}x`, salt, hash)).toBe(false);
  });
});

describe("account login", () => {
  async function startWithAccount(): Promise<{ base: string; store: RelayStore }> {
    const dir = mkdtempSync(join(tmpdir(), "pi-reach-auth-"));
    const store = openRelayStore(join(dir, "relay.sqlite"));
    const relay = await startRelay({ host: "127.0.0.1", port: 0, store, adminToken: TOKEN });
    handles.push({ relay, store, dir });
    store.recordSession({ sessionId: "s1", deviceId: "dev-a", endpointId: "ep-a", at: 1 });
    const account = bootstrapAccount(store, {
      PI_REACH_AUTH_USER: "pi",
      PI_REACH_AUTH_PASSWORD: PASSWORD,
      PI_REACH_AUTH_TOTP: RFC_SECRET,
    }, Date.now());
    expect(account?.username).toBe("pi");
    return { base: `http://127.0.0.1:${relay.port}`, store };
  }

  it("logs in with password + totp, grants the browser, and serves /me", async () => {
    const { base, store } = await startWithAccount();
    const ownerId = Buffer.alloc(32, 3).toString("base64");

    const denied = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "pi", password: "wrong-password", totp: totpCode(RFC_SECRET), ownerId }),
    });
    expect(denied.status).toBe(401);

    const login = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "pi", password: PASSWORD, totp: totpCode(RFC_SECRET), ownerId }),
    });
    expect(login.status).toBe(200);
    const body = await login.json() as { devices: string[] };
    expect(body.devices).toEqual(["dev-a"]);
    expect(store.listGrants("dev-a")).toEqual([ownerId]);

    const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect(cookie).toMatch(/^pi_auth=[0-9a-f]{64}$/);

    const me = await fetch(`${base}/api/auth/me`, { headers: { cookie } });
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual({ username: "pi" });

    const logout = await fetch(`${base}/api/auth/logout`, { method: "POST", headers: { cookie } });
    expect(logout.status).toBe(200);
    expect((await fetch(`${base}/api/auth/me`, { headers: { cookie } })).status).toBe(401);
  });

  it("serves the login page and rejects malformed payloads", async () => {
    const { base } = await startWithAccount();
    const page = await fetch(`${base}/login`);
    expect(page.status).toBe(200);
    expect(page.headers.get("content-type")).toContain("text/html");
    expect(await page.text()).toContain("验证器");

    const missing = await fetch(`${base}/api/auth/login`, { method: "POST", body: JSON.stringify({}) });
    expect(missing.status).toBe(400);

    const badOwner = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "pi", password: PASSWORD, totp: "123456", ownerId: "not-a-key" }),
    });
    expect(badOwner.status).toBe(400);
  });
});

describe("owner id canonicalization", () => {
  it("accepts base64url without padding and returns standard base64", () => {
    const raw = Buffer.alloc(32, 0xfb);
    const standard = raw.toString("base64");
    const urlSafe = standard.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(canonicalOwnerId(standard)).toBe(standard);
    expect(canonicalOwnerId(urlSafe)).toBe(standard);
  });

  it("rejects wrong lengths and junk", () => {
    expect(canonicalOwnerId("nope")).toBeUndefined();
    expect(canonicalOwnerId(Buffer.alloc(16).toString("base64"))).toBeUndefined();
    expect(canonicalOwnerId("")).toBeUndefined();
  });
});

describe("quick login ticket", () => {
  it("verifies a fresh ticket and rejects expired or tampered ones", () => {
    const now = 1_800_000_000_000;
    const ticket = issueQuickToken("secret-value", 60_000, now);
    expect(verifyQuickToken("secret-value", ticket, now)).toBe(true);
    expect(verifyQuickToken("secret-value", ticket, now + 61_000)).toBe(false);
    expect(verifyQuickToken("other-secret", ticket, now)).toBe(false);
    expect(verifyQuickToken("secret-value", `${now + 60_000}.deadbeef`, now)).toBe(false);
  });
});

describe("server-side owner keypair", () => {
  it("generates a 32-byte ed25519 pair usable as canonical owner id", () => {
    const pair = generateOwnerKeypair();
    expect(canonicalOwnerId(pair.publicKey)).toBe(pair.publicKey);
    expect(Buffer.from(pair.secretKey, "base64")).toHaveLength(32);
    expect(Buffer.from(pair.publicKey, "base64")).toHaveLength(32);
  });

  it("returns a keyPair when the client asks to generate one", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pi-reach-gen-"));
    const store = openRelayStore(join(dir, "relay.sqlite"));
    const relay = await startRelay({ host: "127.0.0.1", port: 0, store, adminToken: TOKEN });
    handles.push({ relay, store, dir });
    store.recordSession({ sessionId: "s1", deviceId: "dev-a", endpointId: "ep-a", at: 1 });
    bootstrapAccount(store, { PI_REACH_AUTH_USER: "pi", PI_REACH_AUTH_PASSWORD: PASSWORD, PI_REACH_AUTH_TOTP: RFC_SECRET }, Date.now());
    process.env.PI_REACH_AUTH_TOTP_OPTIONAL = "1";

    const response = await fetch(`http://127.0.0.1:${relay.port}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "pi", password: PASSWORD, totp: "", generate: true }),
    });
    expect(response.status).toBe(200);
    const body = await response.json() as { keyPair?: { publicKey: string } };
    expect(body.keyPair?.publicKey).toBeDefined();
    expect(store.listGrants("dev-a")).toEqual([body.keyPair!.publicKey]);
    delete process.env.PI_REACH_AUTH_TOTP_OPTIONAL;
  });
});
