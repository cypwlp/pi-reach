export declare const IDENTITY_LOCK_RELEASE_AFTER: unique symbol;
/** 等待其他 Pi 进程释放身份锁的默认上限与轮询间隔。 */
export declare const IDENTITY_LOCK_WAIT_TIMEOUT_MS = 15000;
export declare const IDENTITY_LOCK_POLL_INTERVAL_MS = 50;
export interface IdentityLockDeferredRelease {
    readonly [IDENTITY_LOCK_RELEASE_AFTER]: Promise<void>;
}
export interface IdentityLockOptions {
    readonly waitTimeoutMs?: number;
    readonly pollIntervalMs?: number;
}
export declare class IdentityLockTimeoutError extends Error {
    readonly lockPath: string;
    constructor(lockPath: string, waitTimeoutMs: number);
}
export declare function ensurePrivateIdentityDirectory(directory: string): Promise<void>;
export declare function withIdentityLock<T>(directory: string, operation: () => Promise<T>, options?: IdentityLockOptions): Promise<T>;
