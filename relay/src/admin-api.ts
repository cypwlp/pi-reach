import { createHash, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import type { RelayStore } from "./store.js";

/**
 * 只读管理 API，挂在 relay 同一个 HTTP 端口上，默认关闭。
 *
 * 安全约束：
 * - 必须同时配置 store 与 admin token 才启用；缺一则整体表现为 404；
 * - 只允许 GET/HEAD，不提供任何写入路由（pin 等写入走后续的命令行/管理通道）；
 * - token 比较先做 sha256 再定长比较，避免长度与内容侧信道。
 */

export type AdminApiConfig = {
  store: RelayStore;
  token: string;
  allowOrigin?: string;
  now?: () => number;
  /** 标记 endpoint 是否在线；缺省时一律视为离线。 */
  isOnline?: (deviceId: string, endpointId: string) => boolean;
};

export type AdminApi = { handle(request: IncomingMessage, response: ServerResponse): boolean };

const MAX_BODY_BYTES = 1024;
const PREFIX = "/api/";

export function createAdminApi(config: AdminApiConfig): AdminApi | undefined {
  const token = config.token.trim();
  if (token.length < 16) return undefined;
  const expected = digest(token);

  return {
    handle(request, response) {
      const url = request.url ?? "";
      const path = pathname(url);
      if (path === undefined || !path.startsWith(PREFIX)) return false;

      if (request.method === "OPTIONS") {
        writeCors(response, config.allowOrigin);
        response.writeHead(204, { "content-length": "0" });
        response.end();
        return true;
      }
      if (!isAuthorized(request, expected)) {
        respond(response, 401, { error: "unauthorized" }, config.allowOrigin);
        return true;
      }
      const pinMatch = /^\/api\/sessions\/([^"/]{1,128})\/pin$/.exec(path);
      if (pinMatch !== null) {
        if (request.method !== "POST") {
          respond(response, 405, { error: "method_not_allowed" }, config.allowOrigin);
          return true;
        }
        const sessionId = decodeURIComponent(pinMatch[1] ?? "");
        void readJsonBody(request)
          .then((body) => {
            const pinned = body !== null && typeof body === "object" && typeof (body as { pinned?: unknown }).pinned === "boolean"
              ? (body as { pinned: boolean }).pinned
              : undefined;
            if (pinned === undefined) {
              respond(response, 400, { error: "invalid_body" }, config.allowOrigin);
              return;
            }
            if (!config.store.setPinned(sessionId, pinned, (config.now ?? Date.now)())) {
              respond(response, 404, { error: "unknown_session" }, config.allowOrigin);
              return;
            }
            respond(response, 200, { sessionId, pinned }, config.allowOrigin);
          })
          .catch(() => respond(response, 400, { error: "invalid_body" }, config.allowOrigin));
        return true;
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        respond(response, 405, { error: "method_not_allowed" }, config.allowOrigin);
        return true;
      }
      if (request.headers["content-length"] !== undefined && Number(request.headers["content-length"]) > MAX_BODY_BYTES) {
        respond(response, 413, { error: "body_not_allowed" }, config.allowOrigin);
        return true;
      }

      if (path === "/api/health") {
        respond(response, 200, { ok: true }, config.allowOrigin, request.method === "HEAD");
        return true;
      }
      if (path === "/api/sessions") {
        const query = new URLSearchParams(url.includes("?") ? url.slice(url.indexOf("?") + 1) : "");
        const deviceId = query.get("device_id") ?? undefined;
        const pinnedOnly = query.get("pinned") === "1";
        const limit = Number(query.get("limit") ?? "");
        const sessions = config.store.listSessions({
          ...(deviceId === undefined ? {} : { deviceId }),
          ...(pinnedOnly ? { pinnedOnly: true } : {}),
          ...(Number.isFinite(limit) && limit > 0 ? { limit } : {}),
        });
        const isOnline = config.isOnline;
        const decorated = isOnline === undefined ? sessions : sessions.map((row) => ({ ...row, online: isOnline(row.deviceId, row.endpointId) }));
        respond(response, 200, { sessions: decorated }, config.allowOrigin, request.method === "HEAD");
        return true;
      }
      respond(response, 404, { error: "not_found" }, config.allowOrigin);
      return true;
    },
  };
}

function isAuthorized(request: IncomingMessage, expected: Buffer): boolean {
  const header = request.headers.authorization;
  const raw = typeof header === "string" && header.startsWith("Bearer ")
    ? header.slice("Bearer ".length)
    : request.headers["x-admin-token"];
  const provided = typeof raw === "string" ? raw.trim() : "";
  if (provided.length === 0) return false;
  const actual = digest(provided);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function respond(response: ServerResponse, status: number, body: unknown, allowOrigin?: string, headOnly = false): void {
  const payload = JSON.stringify(body);
  writeCors(response, allowOrigin);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": String(Buffer.byteLength(payload)),
    "cache-control": "no-store",
  });
  response.end(headOnly ? undefined : payload);
}

function writeCors(response: ServerResponse, allowOrigin?: string): void {
  if (allowOrigin === undefined || allowOrigin === "") return;
  response.setHeader("access-control-allow-origin", allowOrigin);
  response.setHeader("access-control-allow-headers", "authorization, x-admin-token");
  response.setHeader("access-control-allow-methods", "GET, HEAD, OPTIONS");
  response.setHeader("vary", "origin");
}

function pathname(url: string): string | undefined {
  try {
    return new URL(url, "http://relay.invalid").pathname;
  } catch {
    return undefined;
  }
}

function readJsonBody(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.byteLength;
      if (size > MAX_BODY_BYTES) {
        request.destroy();
        reject(new Error("body too large"));
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(chunks.length === 0 ? null : JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        reject(error instanceof Error ? error : new Error("invalid json"));
      }
    });
    request.on("error", (error) => reject(error));
  });
}
