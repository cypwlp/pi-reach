import { randomUUID } from "node:crypto";
import { chmod, mkdir, open, readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
export const IDENTITY_LOCK_RELEASE_AFTER = Symbol("identity-lock-release-after");
/** 等待其他 Pi 进程释放身份锁的默认上限与轮询间隔。 */
export const IDENTITY_LOCK_WAIT_TIMEOUT_MS = 15_000;
export const IDENTITY_LOCK_POLL_INTERVAL_MS = 50;
export class IdentityLockTimeoutError extends Error {
    lockPath;
    constructor(lockPath, waitTimeoutMs) {
        super(`Identity initialization lock remained held for ${waitTimeoutMs}ms at ${lockPath}. ` +
            "Another process may still be initializing the identity, or a previous process may " +
            "have exited unexpectedly. The lock is never removed automatically. Confirm that no " +
            "identity initialization or keyring operation is still running before removing it manually.");
        this.name = "IdentityLockTimeoutError";
        this.lockPath = lockPath;
    }
}
function isNodeErrorWithCode(error, code) {
    return typeof error === "object" && error !== null && "code" in error &&
        error.code === code;
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
export async function ensurePrivateIdentityDirectory(directory) {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await chmod(directory, 0o700);
}
async function tryAcquire(lockPath) {
    let handle;
    try {
        handle = await open(lockPath, "wx", 0o600);
    }
    catch (error) {
        if (isNodeErrorWithCode(error, "EEXIST"))
            return null;
        throw error;
    }
    const token = randomUUID();
    try {
        await handle.writeFile(JSON.stringify({ pid: process.pid, token, createdAt: new Date().toISOString() }));
        await handle.sync();
        return { handle, path: lockPath, token };
    }
    catch (error) {
        await handle.close().catch(() => undefined);
        await unlink(lockPath).catch(() => undefined);
        throw error;
    }
}
async function acquireIdentityLock(directory, options) {
    await ensurePrivateIdentityDirectory(directory);
    const lockPath = join(directory, "identity.lock");
    const waitTimeoutMs = options.waitTimeoutMs ?? IDENTITY_LOCK_WAIT_TIMEOUT_MS;
    const pollIntervalMs = Math.max(1, options.pollIntervalMs ?? IDENTITY_LOCK_POLL_INTERVAL_MS);
    const deadline = Date.now() + Math.max(0, waitTimeoutMs);
    while (true) {
        const held = await tryAcquire(lockPath);
        if (held)
            return held;
        const remainingMs = deadline - Date.now();
        if (remainingMs <= 0)
            throw new IdentityLockTimeoutError(lockPath, waitTimeoutMs);
        await sleep(Math.min(pollIntervalMs, remainingMs));
    }
}
async function releaseIdentityLock(lock) {
    try {
        let raw;
        try {
            raw = await readFile(lock.path, "utf8");
        }
        catch (error) {
            if (isNodeErrorWithCode(error, "ENOENT"))
                return;
            throw error;
        }
        let token;
        try {
            token = JSON.parse(raw).token;
        }
        catch {
            return;
        }
        if (token !== lock.token)
            return;
        await unlink(lock.path);
    }
    finally {
        await lock.handle.close();
    }
}
function deferredRelease(error) {
    if (typeof error !== "object" || error === null)
        return null;
    const settled = error[IDENTITY_LOCK_RELEASE_AFTER];
    return settled instanceof Promise ? settled : null;
}
export async function withIdentityLock(directory, operation, options = {}) {
    const lock = await acquireIdentityLock(directory, options);
    let releaseWasDeferred = false;
    try {
        return await operation();
    }
    catch (error) {
        const settled = deferredRelease(error);
        if (settled) {
            releaseWasDeferred = true;
            void settled.then(() => releaseIdentityLock(lock), () => releaseIdentityLock(lock)).catch(() => undefined);
        }
        throw error;
    }
    finally {
        if (!releaseWasDeferred)
            await releaseIdentityLock(lock);
    }
}
//# sourceMappingURL=identity-lock.js.map