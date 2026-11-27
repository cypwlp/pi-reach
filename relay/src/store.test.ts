import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { openRelayStore } from "./store.js";

const tempDirs: string[] = [];

function tempFile(): string {
  const dir = mkdtempSync(join(tmpdir(), "pi-reach-store-"));
  tempDirs.push(dir);
  return join(dir, "relay.sqlite");
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir !== undefined) rmSync(dir, { recursive: true, force: true });
  }
});

describe("relay session store", () => {
  it("records endpoints and sessions, then lists them newest first", () => {
    const store = openRelayStore(tempFile());
    store.recordEndpoint({ deviceId: "dev", endpointId: "ep", name: "Pi", cwd: "/work/a", model: "gpt" }, 1_000);
    store.recordSession({ sessionId: "s1", deviceId: "dev", endpointId: "ep", leafId: "l1", frameType: "session_sync", at: 1_000 });
    store.recordSession({ sessionId: "s2", deviceId: "dev", endpointId: "ep", at: 2_000 });

    const rows = store.listSessions();
    expect(rows.map((row) => row.sessionId)).toEqual(["s2", "s1"]);
    expect(rows[1]).toMatchObject({ leafId: "l1", lastFrameType: "session_sync", name: "Pi", cwd: "/work/a", model: "gpt", pinned: false });
    store.close();
  });

  it("keeps first_seen and only advances last_seen on repeated observations", () => {
    const store = openRelayStore(tempFile());
    store.recordSession({ sessionId: "s1", deviceId: "dev", endpointId: "ep", at: 1_000 });
    store.recordSession({ sessionId: "s1", deviceId: "dev", endpointId: "ep", at: 5_000 });
    store.recordSession({ sessionId: "s1", deviceId: "dev", endpointId: "ep", at: 3_000 });

    expect(store.listSessions()[0]).toMatchObject({ firstSeen: 1_000, lastSeen: 5_000 });
    store.close();
  });

  it("persists across reopen and keeps pins ordered before newer sessions", () => {
    const file = tempFile();
    const first = openRelayStore(file);
    first.recordSession({ sessionId: "old", deviceId: "dev", endpointId: "ep", at: 1_000 });
    first.recordSession({ sessionId: "new", deviceId: "dev", endpointId: "ep", at: 9_000 });
    expect(first.setPinned("old", true, 10_000)).toBe(true);
    first.close();

    const second = openRelayStore(file);
    expect(second.listSessions().map((row) => row.sessionId)).toEqual(["old", "new"]);
    expect(second.listSessions({ pinnedOnly: true }).map((row) => row.sessionId)).toEqual(["old"]);
    expect(second.pinnedSessionIds()).toEqual(["old"]);
    expect(second.setPinned("missing", true, 1)).toBe(false);
    second.close();
  });

  it("stores settings and prunes unpinned sessions beyond the cap", () => {
    const store = openRelayStore(tempFile(), { maxSessions: 3 });
    store.setSetting("relay.display", "compact", 1_000);
    expect(store.getSetting("relay.display")).toBe("compact");
    expect(store.getSetting("absent")).toBeUndefined();

    for (let index = 0; index < 10; index += 1) {
      store.recordSession({ sessionId: `s${index}`, deviceId: "dev", endpointId: "ep", at: index });
    }
    store.setPinned("s0", true, 1);
    expect(store.pruneNow()).toBeGreaterThan(0);
    const remaining = store.listSessions({ limit: 50 });
    expect(remaining.length).toBeLessThanOrEqual(4);
    expect(remaining.some((row) => row.sessionId === "s0" && row.pinned)).toBe(true);
    store.close();
  });

  it("is safe to close twice", () => {
    const store = openRelayStore(tempFile());
    store.close();
    expect(() => store.close()).not.toThrow();
  });
});
