import process from "node:process";
import { pathToFileURL } from "node:url";

import { loadCliConfig } from "./config.js";
import { createBoundedLogger } from "./logger.js";
import { startRelay, type RelayHandle } from "./server.js";
import { bootstrapAccount } from "./auth-api.js";
import { openRelayStore, type RelayStore } from "./store.js";

const logEvent = createBoundedLogger(process.stderr);

export async function runCli(): Promise<void> {
  const config = loadCliConfig();
  const store = config.storeFile === undefined ? undefined : openRelayStore(config.storeFile);
  if (store !== undefined) {
    const account = bootstrapAccount(store, process.env, Date.now());
    if (account !== undefined && account.otpauth !== undefined) {
      // 首次播种时把 otpauth 打到日志，方便用验证器扫码；已存在则只提示。
      process.stderr.write(`${JSON.stringify({ event: "auth_account_ready", username: account.username, created: account.created, otpauth: account.otpauth })}
`);
    }
  }
  let relay: RelayHandle;
  try {
    relay = await startRelay({
      host: config.host,
      port: config.port,
      limits: config.limits,
      logger: logEvent,
      ...(store === undefined ? {} : { store }),
      ...(config.adminToken === undefined ? {} : { adminToken: config.adminToken }),
      ...(config.adminOrigin === undefined ? {} : { adminOrigin: config.adminOrigin }),
    });
  } catch (error) {
    store?.close();
    throw error;
  }
  // 先注册信号处理再宣布就绪：Linux 上写管道是同步的，读到 relay_listening 的一方可能立刻发送 SIGTERM。
  installShutdown(relay, store);
  process.stderr.write(`${JSON.stringify({ event: "relay_listening", host: config.host, port: relay.port })}\n`);
}

function installShutdown(relay: RelayHandle, store: RelayStore | undefined): void {
  let stopping = false;
  const stop = () => {
    if (stopping) return;
    stopping = true;
    void relay.close()
      .catch((error: unknown) => {
        process.stderr.write(`${JSON.stringify({ event: "shutdown_failed", error: errorName(error) })}\n`);
        process.exitCode = 1;
      })
      .finally(() => {
        try {
          store?.close();
        } catch {
          process.exitCode = 1;
        }
      });
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "UnknownError";
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  runCli().catch((error: unknown) => {
    process.stderr.write(`${JSON.stringify({ event: "startup_failed", error: errorName(error) })}\n`);
    process.exitCode = 1;
  });
}
