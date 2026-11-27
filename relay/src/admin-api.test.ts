import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { startRelay, type RelayHandle } from "./server.js";
import { openRelayStore, type RelayStore } from "./store.js";

const TOKEN = "test-admin-token-0123456789";
const handles: Array<{ relay: RelayHandle; store: RelayStore; dir: string }> = [];

async function start(): Promise<{ base: string; relay: RelayHandle; store: RelayStore }> {
  const dir = mkdtempSync(join(tmpdir(), "pi-reach-admin-"));
  const store = openRelayStore(join(dir, "relay.sqlite"));
  const relay = await startRelay({ host: "127.0.0.1", port: 0, store, adminToken: TOKEN, adminOrigin: "https://pr.example" });
  handles.push({ relay, store, dir });
  return { base: `http://127.0.0.1:${relay.port}`, relay, store };
}

afterEach(async () => {
  while (handles.length > 0) {
    const entry = handles.pop();
    if (entry === undefined) continue;
    await entry.relay.close();
    entry.store.close();
    rmSync(entry.dir, { recursive: true, force: true });
  }
});

describe("relay admin api", () => {
  it("serves the session index only with a valid bearer token", async () => {
    const { base, store } = await start();
    store.recordSession({ sessionId: "s1", deviceId: "dev", endpointId: "ep", at: 1 });

    const denied = await fetch(`${base}/api/sessions`);
    expect(denied.status).toBe(401);

    const wrong = await fetch(`${base}/api/sessions`, { headers: { authorization: "Bearer nope" } });
    expect(wrong.status).toBe(401);

    const ok = await fetch(`${base}/api/sessions`, { headers: { authorization: `Bearer ${TOKEN}` } });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://pr.example");
    const body = (await ok.json()) as { sessions: Array<{ sessionId: string }> };
    expect(body.sessions.map((row) => row.sessionId)).toEqual(["s1"]);
  });

  it("keeps /health public and rejects writes", async () => {
    const { base } = await start();
    expect((await fetch(`${base}/health`)).status).toBe(200);
    const write = await fetch(`${base}/api/sessions`, { method: "POST", headers: { authorization: `Bearer ${TOKEN}` } });
    expect(write.status).toBe(405);
    const unknown = await fetch(`${base}/api/nope`, { headers: { authorization: `Bearer ${TOKEN}` } });
    expect(unknown.status).toBe(404);
  });

  it("stays disabled when no token is configured", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pi-reach-admin-off-"));
    const store = openRelayStore(join(dir, "relay.sqlite"));
    const relay = await startRelay({ host: "127.0.0.1", port: 0, store });
    handles.push({ relay, store, dir });
    const response = await fetch(`http://127.0.0.1:${relay.port}/api/sessions`);
    expect(response.status).toBe(404);
  });

  it("defaults to no admin api when no store is provided", async () => {
    const relay = await startRelay({ host: "127.0.0.1", port: 0 });
    const response = await fetch(`http://127.0.0.1:${relay.port}/api/sessions`, { headers: { authorization: `Bearer ${TOKEN}` } });
    expect(response.status).toBe(404);
    await relay.close();
  });
});
