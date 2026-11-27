/**
 * 从 route 帧的 `ct`（base64 的明文 JSON）里读取会话标识，仅用于建立索引。
 *
 * 约束：
 * - 不做完整 JSON 解析，避免每帧都为体积较大的 timeline 分配对象；
 * - 只在长度上限内尝试，超限直接放弃；
 * - 任何异常都返回 undefined，调用方不得因索引失败而影响路由。
 */

const MAX_DECODED_BYTES = 1024 * 1024;
const ID_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;
const SESSION_ID_PATTERN = /"session_id":"([^"\\]{1,128})"/;
const LEAF_ID_PATTERN = /"leaf_id":"([^"\\]{1,128})"/;
const FRAME_TYPE_PATTERN = /"type":"([a-z_]{1,64})"/;

export type SessionHint = {
  sessionId: string;
  leafId: string | null;
  frameType: string | null;
};

export function decodeRoutePayload(ct: string, maxBytes: number = MAX_DECODED_BYTES): string | undefined {
  if (typeof ct !== "string" || ct.length === 0) return undefined;
  // base64 每 4 个字符对应 3 个字节，先按上限快速排除超大帧。
  if (ct.length > Math.ceil((maxBytes / 3) * 4) + 4) return undefined;
  let bytes: Buffer;
  try {
    bytes = Buffer.from(ct, "base64");
  } catch {
    return undefined;
  }
  if (bytes.byteLength === 0 || bytes.byteLength > maxBytes) return undefined;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

export function readSessionHint(ct: string, maxBytes: number = MAX_DECODED_BYTES): SessionHint | undefined {
  const payload = decodeRoutePayload(ct, maxBytes);
  if (payload === undefined) return undefined;
  const sessionId = firstValid(payload, SESSION_ID_PATTERN);
  if (sessionId === undefined) return undefined;
  return {
    sessionId,
    leafId: firstValid(payload, LEAF_ID_PATTERN) ?? null,
    frameType: firstValid(payload, FRAME_TYPE_PATTERN) ?? null,
  };
}

function firstValid(payload: string, pattern: RegExp): string | undefined {
  const match = pattern.exec(payload);
  if (match === null) return undefined;
  const value = match[1];
  return value !== undefined && ID_PATTERN.test(value) ? value : undefined;
}
