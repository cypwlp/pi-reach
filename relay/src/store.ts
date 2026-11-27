import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * Relay 侧持久化。只保存“索引”和“偏好”，不保存消息正文：
 * 会话内容仍只存在于电脑上的 Pi。写入失败不得影响路由，调用方负责吞掉异常。
 */

export type EndpointSnapshot = {
  deviceId: string;
  endpointId: string;
  kind?: string | null;
  name?: string | null;
  cwd?: string | null;
  model?: string | null;
};

export type SessionObservation = {
  sessionId: string;
  deviceId: string;
  endpointId: string;
  leafId?: string | null;
  frameType?: string | null;
  at: number;
};

export type SessionRow = {
  sessionId: string;
  deviceId: string;
  endpointId: string;
  leafId: string | null;
  lastFrameType: string | null;
  name: string | null;
  cwd: string | null;
  model: string | null;
  firstSeen: number;
  lastSeen: number;
  pinned: boolean;
  pinnedAt: number | null;
};

export type ListSessionsOptions = { limit?: number; deviceId?: string; pinnedOnly?: boolean };

export type RelayStore = {
  recordEndpoint(endpoint: EndpointSnapshot, at: number): void;
  recordSession(observation: SessionObservation): void;
  listSessions(options?: ListSessionsOptions): SessionRow[];
  pinnedSessionIds(limit?: number): string[];
  setPinned(sessionId: string, pinned: boolean, at: number): boolean;
  getSetting(key: string): string | undefined;
  setSetting(key: string, value: string, at: number): void;
  /** 手动清理超出上限的非 pinned 会话，返回删除行数。 */
  pruneNow(): number;
  close(): void;
};

export type OpenStoreOptions = { maxSessions?: number };

const SCHEMA_VERSION = 1;
const DEFAULT_MAX_SESSIONS = 5_000;
const PRUNE_INTERVAL = 256;
const MAX_TEXT_CHARS = 512;
const MAX_LIMIT = 1_000;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS endpoints (
  device_id TEXT NOT NULL,
  endpoint_id TEXT NOT NULL,
  kind TEXT,
  name TEXT,
  cwd TEXT,
  model TEXT,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (device_id, endpoint_id)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  endpoint_id TEXT NOT NULL,
  leaf_id TEXT,
  last_frame_type TEXT,
  name TEXT,
  cwd TEXT,
  model TEXT,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  pinned_at INTEGER
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS sessions_last_seen ON sessions (last_seen DESC);
CREATE INDEX IF NOT EXISTS sessions_device ON sessions (device_id, last_seen DESC);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
) WITHOUT ROWID;
`;

export function openRelayStore(file: string, options: OpenStoreOptions = {}): RelayStore {
  const maxSessions = positiveInteger(options.maxSessions ?? DEFAULT_MAX_SESSIONS, "maxSessions");
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA synchronous = NORMAL");
  db.exec("PRAGMA busy_timeout = 2000");
  db.exec(SCHEMA);
  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);

  const upsertEndpoint = db.prepare(`
    INSERT INTO endpoints (device_id, endpoint_id, kind, name, cwd, model, first_seen, last_seen)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (device_id, endpoint_id) DO UPDATE SET
      kind = COALESCE(excluded.kind, endpoints.kind),
      name = COALESCE(excluded.name, endpoints.name),
      cwd = COALESCE(excluded.cwd, endpoints.cwd),
      model = COALESCE(excluded.model, endpoints.model),
      last_seen = excluded.last_seen
  `);
  const readEndpoint = db.prepare("SELECT kind, name, cwd, model FROM endpoints WHERE device_id = ? AND endpoint_id = ?");
  const upsertSession = db.prepare(`
    INSERT INTO sessions (session_id, device_id, endpoint_id, leaf_id, last_frame_type, name, cwd, model, first_seen, last_seen)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (session_id) DO UPDATE SET
      device_id = excluded.device_id,
      endpoint_id = excluded.endpoint_id,
      leaf_id = COALESCE(excluded.leaf_id, sessions.leaf_id),
      last_frame_type = COALESCE(excluded.last_frame_type, sessions.last_frame_type),
      name = COALESCE(excluded.name, sessions.name),
      cwd = COALESCE(excluded.cwd, sessions.cwd),
      model = COALESCE(excluded.model, sessions.model),
      last_seen = MAX(excluded.last_seen, sessions.last_seen)
  `);
  const selectSessions = db.prepare(`
    SELECT session_id, device_id, endpoint_id, leaf_id, last_frame_type, name, cwd, model,
           first_seen, last_seen, pinned, pinned_at
    FROM sessions
    WHERE (? IS NULL OR device_id = ?) AND (? = 0 OR pinned = 1)
    ORDER BY pinned DESC, last_seen DESC
    LIMIT ?
  `);
  const selectPinned = db.prepare("SELECT session_id FROM sessions WHERE pinned = 1 ORDER BY pinned_at DESC LIMIT ?");
  const updatePin = db.prepare("UPDATE sessions SET pinned = ?, pinned_at = ? WHERE session_id = ?");
  const selectSetting = db.prepare("SELECT value FROM settings WHERE key = ?");
  const upsertSetting = db.prepare(`
    INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);
  const prune = db.prepare(`
    DELETE FROM sessions WHERE session_id IN (
      SELECT session_id FROM sessions WHERE pinned = 0 ORDER BY last_seen DESC LIMIT -1 OFFSET ?
    )
  `);
  const countSessions = db.prepare("SELECT COUNT(*) AS total FROM sessions");

  let insertsSincePrune = 0;
  let closed = false;

  const pruneIfNeeded = (): void => {
    insertsSincePrune += 1;
    if (insertsSincePrune < PRUNE_INTERVAL) return;
    insertsSincePrune = 0;
    prune.run(maxSessions);
  };

  return {
    recordEndpoint(endpoint, at) {
      const stamp = timestamp(at);
      upsertEndpoint.run(
        endpoint.deviceId,
        endpoint.endpointId,
        text(endpoint.kind),
        text(endpoint.name),
        text(endpoint.cwd),
        text(endpoint.model),
        stamp,
        stamp,
      );
    },

    recordSession(observation) {
      const stamp = timestamp(observation.at);
      const known = readEndpoint.get(observation.deviceId, observation.endpointId) as
        | { kind: string | null; name: string | null; cwd: string | null; model: string | null }
        | undefined;
      upsertSession.run(
        observation.sessionId,
        observation.deviceId,
        observation.endpointId,
        text(observation.leafId),
        text(observation.frameType),
        known?.name ?? null,
        known?.cwd ?? null,
        known?.model ?? null,
        stamp,
        stamp,
      );
      pruneIfNeeded();
    },

    listSessions(options = {}) {
      const limit = boundedLimit(options.limit);
      const deviceId = options.deviceId ?? null;
      const pinnedOnly = options.pinnedOnly === true ? 1 : 0;
      const rows = selectSessions.all(deviceId, deviceId, pinnedOnly, limit) as RawSessionRow[];
      return rows.map(toSessionRow);
    },

    pinnedSessionIds(limit = MAX_LIMIT) {
      return (selectPinned.all(boundedLimit(limit)) as Array<{ session_id: string }>).map((row) => row.session_id);
    },

    setPinned(sessionId, pinned, at) {
      const result = updatePin.run(pinned ? 1 : 0, pinned ? timestamp(at) : null, sessionId);
      return Number(result.changes) > 0;
    },

    getSetting(key) {
      const row = selectSetting.get(key) as { value: string } | undefined;
      return row?.value;
    },

    setSetting(key, value, at) {
      upsertSetting.run(key, value, timestamp(at));
    },

    pruneNow() {
      const result = prune.run(maxSessions);
      return Number(result.changes);
    },

    close() {
      if (closed) return;
      closed = true;
      db.close();
    },
  };
}

type RawSessionRow = {
  session_id: string;
  device_id: string;
  endpoint_id: string;
  leaf_id: string | null;
  last_frame_type: string | null;
  name: string | null;
  cwd: string | null;
  model: string | null;
  first_seen: number;
  last_seen: number;
  pinned: number;
  pinned_at: number | null;
};

function toSessionRow(row: RawSessionRow): SessionRow {
  return {
    sessionId: row.session_id,
    deviceId: row.device_id,
    endpointId: row.endpoint_id,
    leafId: row.leaf_id,
    lastFrameType: row.last_frame_type,
    name: row.name,
    cwd: row.cwd,
    model: row.model,
    firstSeen: row.first_seen,
    lastSeen: row.last_seen,
    pinned: row.pinned === 1,
    pinnedAt: row.pinned_at,
  };
}

function text(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  return trimmed.length > MAX_TEXT_CHARS ? trimmed.slice(0, MAX_TEXT_CHARS) : trimmed;
}

function timestamp(value: number): number {
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : Date.now();
}

function boundedLimit(value: number | undefined): number {
  if (value === undefined) return 200;
  if (!Number.isFinite(value)) return 200;
  const whole = Math.floor(value);
  if (whole < 1) return 1;
  return whole > MAX_LIMIT ? MAX_LIMIT : whole;
}

function positiveInteger(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer`);
  return value;
}

export const STORE_SCHEMA_VERSION = SCHEMA_VERSION;
export const STORE_SESSION_COUNT_UNAVAILABLE = () => undefined;

export function countStoredSessions(store: RelayStore): number {
  // 供 health 端點回報規模；store 實作不暴露 db，改用公開 API 近似。
  return store.listSessions({ limit: MAX_LIMIT }).length;
}
