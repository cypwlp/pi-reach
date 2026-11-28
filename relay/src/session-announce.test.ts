import { generateKeyPairSync, randomUUID, sign, type KeyObject } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";

import { startRelay, type RelayHandle } from "./server.js";
import { openRelayStore, type RelayStore } from "./store.js";

const TOKEN = "test-admin-token-0123456789";
const handles: Array<{ relay: RelayHandle; store: RelayStore; dir: string }> = [];

function hostKeys(): { pub: string; priv: KeyObject } {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const der = publicKey.export({ format: "der", type: "spki" });
  return { pub: der.subarray(der.length - 32).toString("base64"), priv: privateKey };
}

async function startRelayWithStore(): Promise<{ relay: RelayHandle; store: RelayStore; base: string }> {
  const dir = mkdtempSync(join(tmpdir(), "pi-reach-announce-"));
  const store = openRelayStore(join(dir, "relay.sqlite"));
  const relay = await startRelay({ host: "127.0.0.1", port: 0, store, adminToken: TOKEN });
  handles.push({ relay, store, dir });
  return { relay, store, base: `http://127.0.0.1:${relay.port}` };
}

async function connectHost(port: number, hello: Record<string, unknown>, priv: KeyObject): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`ws://127.0.0.1:${port}/`);
    const timer = setTimeout(() => reject(new Error("host handshake timeout")), 4_000);
    socket.on("open", () => socket.send(JSON.stringify(hello)));
    socket.on("message", (raw) => {
      const frame = JSON.parse(String(raw)) as { type?: string; nonce?: string };
      if (frame.type === "challenge" && typeof frame.nonce === "string") {
        const signature = sign(null, Buffer.from(frame.nonce, "base64"), priv).toString("base64");
        socket.send(JSON.stringify({ type: "auth", sig: signature }));
        clearTimeout(timer);
        resolve(socket);
      }
    });
    socket.on("error", (error) => { clearTimeout(timer); reject(error); });
  });
}

async function listSessions(base: string): Promise<Array<{ sessionId: string; lastFrameType: string | null }>> {
  const response = await fetch(`${base}/api/sessions`, { headers: { authorization: `Bearer ${TOKEN}` } });
  const body = (await response.json()) as { sessions: Array<{ sessionId: string; lastFrameType: string | null }> };
  return body.sessions;
}

async function waitFor<T>(probe: () => Promise<T | undefined>, timeoutMs = 2_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await probe();
    if (value !== undefined) return value;
    if (Date.now() > deadline) throw new Error("condition not met in time");
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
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

describe("session_announce", () => {
  it("indexes a session even when no browser is connected", async () => {
    const { relay, base } = await startRelayWithStore();
    const keys = hostKeys();
    const endpointId = randomUUID();
    const runtimeInstanceId = randomUUID();
    const socket = await connectHost(relay.port, {
      type: "hello",
      protocol_version: 2,
      role: "host",
      pubkey: keys.pub,
      endpoint_id: endpointId,
      runtime_instance_id: runtimeInstanceId,
      metadata: { kind: "interactive", name: "Pi", cwd: "/work", model: "gpt" },
      authorized_owner_ids: [],
    }, keys.priv);

    const sessionId = "01a210aa-cfde-74c3";
    socket.send(JSON.stringify({
      type: "session_announce",
      endpoint_id: endpointId,
      runtime_instance_id: runtimeInstanceId,
      session_id: sessionId,
      leaf_id: "4a7870ec",
    }));

    const row = await waitFor(async () => (await listSessions(base)).find((item) => item.sessionId === sessionId));
    expect(row).toMatchObject({ sessionId, lastFrameType: "session_announce" });
    socket.close();
  });

  it("drops announcements for another endpoint", async () => {
    const { relay, base } = await startRelayWithStore();
    const keys = hostKeys();
    const endpointId = randomUUID();
    const socket = await connectHost(relay.port, {
      type: "hello",
      protocol_version: 2,
      role: "host",
      pubkey: keys.pub,
      endpoint_id: endpointId,
      runtime_instance_id: randomUUID(),
      metadata: { kind: "interactive" },
      authorized_owner_ids: [],
    }, keys.priv);

    socket.send(JSON.stringify({
      type: "session_announce",
      endpoint_id: randomUUID(),
      runtime_instance_id: randomUUID(),
      session_id: "should-not-land",
    }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(await listSessions(base)).toEqual([]);
    socket.close();
  });

  it("rejects malformed session ids without closing the connection", async () => {
    const { relay, base } = await startRelayWithStore();
    const keys = hostKeys();
    const endpointId = randomUUID();
    const runtimeInstanceId = randomUUID();
    const socket = await connectHost(relay.port, {
      type: "hello",
      protocol_version: 2,
      role: "host",
      pubkey: keys.pub,
      endpoint_id: endpointId,
      runtime_instance_id: runtimeInstanceId,
      metadata: { kind: "interactive" },
      authorized_owner_ids: [],
    }, keys.priv);

    socket.send(JSON.stringify({ type: "session_announce", endpoint_id: endpointId, runtime_instance_id: runtimeInstanceId, session_id: "bad id with spaces" }));
    socket.send(JSON.stringify({ type: "session_announce", endpoint_id: endpointId, runtime_instance_id: runtimeInstanceId, session_id: "good-id" }));

    const rows = await waitFor(async () => {
      const found = await listSessions(base);
      return found.length > 0 ? found : undefined;
    });
    expect(rows.map((row) => row.sessionId)).toEqual(["good-id"]);
    expect(socket.readyState).toBe(WebSocket.OPEN);
    socket.close();
  });
  it("asks the host for its current session right after auth", async () => {
    const { relay } = await startRelayWithStore();
    const keys = hostKeys();
    const endpointId = randomUUID();
    const answer = await new Promise<string>((resolve, reject) => {
      const socket = new WebSocket(`ws://127.0.0.1:${relay.port}/`);
      const timer = setTimeout(() => reject(new Error("no session_query")), 4_000);
      socket.on("open", () => socket.send(JSON.stringify({
        type: "hello",
        protocol_version: 2,
        role: "host",
        pubkey: keys.pub,
        endpoint_id: endpointId,
        runtime_instance_id: randomUUID(),
        metadata: { kind: "interactive" },
        authorized_owner_ids: [],
      })));
      socket.on("message", (raw) => {
        const frame = JSON.parse(String(raw)) as { type?: string; nonce?: string };
        if (frame.type === "challenge" && typeof frame.nonce === "string") {
          socket.send(JSON.stringify({ type: "auth", sig: sign(null, Buffer.from(frame.nonce, "base64"), keys.priv).toString("base64") }));
        }
        if (frame.type === "session_query") {
          clearTimeout(timer);
          socket.close();
          resolve("session_query");
        }
      });
      socket.on("error", (error) => { clearTimeout(timer); reject(error); });
    });
    expect(answer).toBe("session_query");
  });
  it("pushes owner_grant to the host of that device (no pairing code needed)", async () => {
    const { relay, base } = await startRelayWithStore();
    const keys = hostKeys();
    const endpointId = randomUUID();
    const socket = await connectHost(relay.port, {
      type: "hello",
      protocol_version: 2,
      role: "host",
      pubkey: keys.pub,
      endpoint_id: endpointId,
      runtime_instance_id: randomUUID(),
      metadata: { kind: "interactive" },
      authorized_owner_ids: [],
    }, keys.priv);

    const ownerKeys = hostKeys();
    const frames: Array<{ type?: string; owner_id?: string }> = [];
    socket.on("message", (raw) => { frames.push(JSON.parse(String(raw)) as { type?: string }); });

    const response = await fetch(`${base}/api/owners/grant`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ deviceId: keys.pub, ownerId: ownerKeys.pub }),
    });
    expect(response.status).toBe(200);

    await waitFor(async () => frames.find((frame) => frame.type === "owner_grant"));
    expect(frames.find((frame) => frame.type === "owner_grant")?.owner_id).toBe(ownerKeys.pub);

    const missing = await fetch(`${base}/api/owners/grant`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ deviceId: ownerKeys.pub, ownerId: ownerKeys.pub }),
    });
    expect(missing.status).toBe(404);

    const invalid = await fetch(`${base}/api/owners/grant`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ deviceId: "nope", ownerId: "nope" }),
    });
    expect(invalid.status).toBe(400);
    socket.close();
  });
});
