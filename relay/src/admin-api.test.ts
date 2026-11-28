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
  it("serves the dashboard page without a token and pins sessions with one", async () => {
    const { base, store } = await start();
    store.recordSession({ sessionId: "pin-me", deviceId: "dev", endpointId: "ep", at: 1 });

    const page = await fetch(`${base}/sessions`);
    expect(page.status).toBe(200);
    expect(page.headers.get("content-type")).toContain("text/html");
    const html = await page.text();
    expect(html).toContain("Pi Reach");
    expect(html).not.toContain(TOKEN);

    const denied = await fetch(`${base}/api/sessions/pin-me/pin`, { method: "POST", body: JSON.stringify({ pinned: true }) });
    expect(denied.status).toBe(401);

    const pin = await fetch(`${base}/api/sessions/pin-me/pin`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ pinned: true }),
    });
    expect(pin.status).toBe(200);
    expect(store.listSessions({ pinnedOnly: true }).map((row) => row.sessionId)).toEqual(["pin-me"]);

    const unpin = await fetch(`${base}/api/sessions/pin-me/pin`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ pinned: false }),
    });
    expect(unpin.status).toBe(200);
    expect(store.listSessions({ pinnedOnly: true })).toEqual([]);
  });

  it("rejects bad pin payloads and unknown sessions", async () => {
    const { base } = await start();
    const invalid = await fetch(`${base}/api/sessions/whatever/pin`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ pinned: "yes" }),
    });
    expect(invalid.status).toBe(400);

    const unknown = await fetch(`${base}/api/sessions/whatever/pin`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ pinned: true }),
    });
    expect(unknown.status).toBe(404);

    const wrongMethod = await fetch(`${base}/api/sessions/whatever/pin`, { headers: { authorization: `Bearer ${TOKEN}` } });
    expect(wrongMethod.status).toBe(405);
  });

  it("marks sessions online through the injected registry probe", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pi-reach-online-"));
    const store = openRelayStore(join(dir, "relay.sqlite"));
    store.recordSession({ sessionId: "live", deviceId: "dev", endpointId: "ep", at: 1 });
    const relay = await startRelay({ host: "127.0.0.1", port: 0, store, adminToken: TOKEN });
    handles.push({ relay, store, dir });
    const body = await (await fetch(`http://127.0.0.1:${relay.port}/api/sessions`, { headers: { authorization: `Bearer ${TOKEN}` } })).json() as { sessions: Array<{ online: boolean }> };
    expect(body.sessions[0]?.online).toBe(false);
  });
  it("toggles resident independently of pin and filters by resident", async () => {
    const { base, store } = await start();
    store.recordSession({ sessionId: "keep-me", deviceId: "dev", endpointId: "ep", at: 1 });
    store.recordSession({ sessionId: "star-me", deviceId: "dev", endpointId: "ep", at: 2 });

    const resident = await fetch(`${base}/api/sessions/keep-me/resident`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ resident: true }),
    });
    expect(resident.status).toBe(200);

    const pinned = await fetch(`${base}/api/sessions/star-me/pin`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ pinned: true }),
    });
    expect(pinned.status).toBe(200);

    const residentList = await (await fetch(`${base}/api/sessions?resident=1`, { headers: { authorization: `Bearer ${TOKEN}` } })).json() as { sessions: Array<{ sessionId: string; resident: boolean; pinned: boolean }> };
    expect(residentList.sessions.map((row) => row.sessionId)).toEqual(["keep-me"]);
    expect(residentList.sessions[0]).toMatchObject({ resident: true, pinned: false });

    const pinnedList = await (await fetch(`${base}/api/sessions?pinned=1`, { headers: { authorization: `Bearer ${TOKEN}` } })).json() as { sessions: Array<{ sessionId: string }> };
    expect(pinnedList.sessions.map((row) => row.sessionId)).toEqual(["star-me"]);

    const bad = await fetch(`${base}/api/sessions/keep-me/resident`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ resident: "yes" }),
    });
    expect(bad.status).toBe(400);
  });
});
