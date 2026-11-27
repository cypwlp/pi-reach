import { describe, expect, it } from "vitest";

import { decodeRoutePayload, readSessionHint } from "./session-index.js";

function encode(value: unknown): string {
  return Buffer.from(typeof value === "string" ? value : JSON.stringify(value), "utf8").toString("base64");
}

describe("session index hints", () => {
  it("extracts session, leaf and frame type from a routed payload", () => {
    const ct = encode({ v: 2, type: "session_sync", session_id: "01a210aa-cfde-74c3", leaf_id: "4a7870ec", before: null, limit: 200 });
    expect(readSessionHint(ct)).toEqual({ sessionId: "01a210aa-cfde-74c3", leafId: "4a7870ec", frameType: "session_sync" });
  });

  it("returns a hint without optional fields", () => {
    expect(readSessionHint(encode({ type: "hello", session_id: "abc123" }))).toEqual({ sessionId: "abc123", leafId: null, frameType: "hello" });
  });

  it("ignores payloads without a usable session id", () => {
    expect(readSessionHint(encode({ type: "hello" }))).toBeUndefined();
    expect(readSessionHint(encode({ session_id: "has space" }))).toBeUndefined();
    expect(readSessionHint(encode({ session_id: "" }))).toBeUndefined();
    expect(readSessionHint(encode({ session_id: "x".repeat(200) }))).toBeUndefined();
  });

  it("rejects oversized, empty, non-base64 and non-utf8 payloads", () => {
    expect(readSessionHint("")).toBeUndefined();
    expect(readSessionHint("not base64 !!!")).toBeUndefined();
    expect(readSessionHint(Buffer.from([0xff, 0xfe, 0xfd]).toString("base64"))).toBeUndefined();
    const big = encode({ session_id: "abc123", pad: "y".repeat(4096) });
    expect(readSessionHint(big, 1024)).toBeUndefined();
    expect(decodeRoutePayload(Buffer.alloc(2048, 0x61).toString("base64"), 1024)).toBeUndefined();
  });

  it("decodes payloads below the byte cap", () => {
    expect(decodeRoutePayload(encode("hello"), 1024)).toBe("hello");
  });
});
