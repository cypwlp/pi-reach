import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 极简 TOTP（RFC 6238，HMAC-SHA1，30 秒步长，6 位）。不引入依赖：
 * 认证器 App 显示的六位码由这些参数决定，改动步长会让所有已有绑定失效。
 */

const DIGITS = 6;
export const TOTP_STEP_SECONDS = 30;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function decodeBase32(secret: string): Buffer {
  const normalized = secret.trim().replace(/=+$/g, "").replace(/\s+/g, "").toUpperCase();
  let buffer = 0;
  let bits = 0;
  const out: number[] = [];
  for (const char of normalized) {
    const value = ALPHABET.indexOf(char);
    if (value < 0) throw new Error("invalid base32 secret");
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >>> bits) & 0xff);
    }
  }
  return Buffer.from(out);
}

/** 生成某个时间步的验证码；测试与调试用，服务端只用 verifyTotp。 */
export function totpCode(secret: string, atMs: number = Date.now(), step: number = 0): string {
  const key = decodeBase32(secret);
  if (key.length === 0) throw new Error("empty totp secret");
  const counter = Math.floor(atMs / 1000 / TOTP_STEP_SECONDS) + step;
  const message = Buffer.alloc(8);
  message.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  message.writeUInt32BE(counter >>> 0, 4);
  const digest = createHmac("sha1", key).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = ((digest[offset] & 0x7f) << 24)
    | ((digest[offset + 1] ?? 0) << 16)
    | ((digest[offset + 2] ?? 0) << 8)
    | (digest[offset + 3] ?? 0);
  return String(binary % 10 ** DIGITS).padStart(DIGITS, "0");
}

/** 允许前后各一个步长的时钟漂移。 */
export function verifyTotp(secret: string, code: string, atMs: number = Date.now()): boolean {
  const candidate = code.trim().replace(/\s+/g, "");
  if (!/^\d{6}$/.test(candidate)) return false;
  const expected = Buffer.from(candidate, "utf8");
  let matched = false;
  for (const step of [0, -1, 1]) {
    let generated: string;
    try { generated = totpCode(secret, atMs, step); } catch { return false; }
    if (generated.length === expected.length && timingSafeEqual(Buffer.from(generated, "utf8"), expected)) matched = true;
  }
  return matched;
}

/** 生成新的 base32 密钥（160 位，标准长度）。 */
export function generateTotpSecret(randomBytes: (size: number) => Buffer): string {
  const bytes = randomBytes(20);
  let out = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += ALPHABET[(buffer >>> bits) & 0x1f];
    }
  }
  if (bits > 0) out += ALPHABET[(buffer << (5 - bits)) & 0x1f];
  return out;
}

export function otpauthUrl(issuer: string, account: string, secret: string): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({ secret, issuer, algorithm: "SHA1", digits: String(DIGITS), period: String(TOTP_STEP_SECONDS) });
  return `otpauth://totp/${label}?${params.toString()}`;
}
