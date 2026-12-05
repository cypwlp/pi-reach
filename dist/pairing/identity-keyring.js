import { IDENTITY_LOCK_RELEASE_AFTER, } from "./identity-lock.js";
export class KeyringReadTimeoutError extends Error {
    constructor(op, timeoutMs) {
        super(`keyring ${op} timed out after ${timeoutMs}ms`);
        this.name = "KeyringReadTimeoutError";
    }
}
export class KeyringMutationTimeoutError extends Error {
    [IDENTITY_LOCK_RELEASE_AFTER];
    constructor(op, timeoutMs, settled) {
        super(`keyring ${op} timed out after ${timeoutMs}ms; the underlying operation is still pending`);
        this.name = "KeyringMutationTimeoutError";
        this[IDENTITY_LOCK_RELEASE_AFTER] = settled.then(() => undefined, () => undefined);
    }
}
/** 单次钥匙串操作的超时；超时后底层调用仍在进行，由调用方等待其结束再释放身份锁。 */
const KEYRING_OPERATION_TIMEOUT_MS = 3_000;
let keyringOperationTimeoutMs = KEYRING_OPERATION_TIMEOUT_MS;
export function _setKeyringOperationTimeoutForTest(timeoutMs) {
    keyringOperationTimeoutMs = timeoutMs ?? KEYRING_OPERATION_TIMEOUT_MS;
}
export function _runKeyringOperationWithTimeoutForTest(operation, op, mutating, timeoutMs) {
    return withKeyringTimeout(operation, op, mutating, timeoutMs);
}
function withKeyringTimeout(operation, op, mutating, timeoutMs = keyringOperationTimeoutMs) {
    const settled = operation.then(() => undefined, () => undefined);
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(mutating
                ? new KeyringMutationTimeoutError(op, timeoutMs, settled)
                : new KeyringReadTimeoutError(op, timeoutMs));
        }, timeoutMs);
        operation.then((value) => {
            clearTimeout(timer);
            resolve(value);
        }, (error) => {
            clearTimeout(timer);
            reject(error);
        });
    });
}
let asyncEntryCtor = null;
let nativeBindingError = null;
async function loadAsyncEntry() {
    if (asyncEntryCtor)
        return asyncEntryCtor;
    if (nativeBindingError)
        throw nativeBindingError;
    try {
        const mod = await import("@napi-rs/keyring");
        asyncEntryCtor = mod.AsyncEntry;
        return asyncEntryCtor;
    }
    catch (error) {
        nativeBindingError = error;
        throw error;
    }
}
export function nativeBindingUnavailable() {
    return nativeBindingError !== null;
}
export function _setNativeBindingErrorForTest(error) {
    asyncEntryCtor = null;
    nativeBindingError = error;
}
export class NapiKeyringBackend {
    async read(service, account) {
        const AsyncEntry = await loadAsyncEntry();
        const entry = new AsyncEntry(service, account);
        return withKeyringTimeout(entry.getPassword(), `read(${service})`, false);
    }
    async write(service, account, value) {
        const AsyncEntry = await loadAsyncEntry();
        const entry = new AsyncEntry(service, account);
        await withKeyringTimeout(entry.setPassword(value), `write(${service})`, true);
    }
    async delete(service, account) {
        let entry;
        try {
            const AsyncEntry = await loadAsyncEntry();
            entry = new AsyncEntry(service, account);
        }
        catch {
            return false;
        }
        try {
            return await withKeyringTimeout(entry.deleteCredential(), `delete(${service})`, true);
        }
        catch (error) {
            if (error instanceof KeyringMutationTimeoutError)
                throw error;
            return false;
        }
    }
}
//# sourceMappingURL=identity-keyring.js.map