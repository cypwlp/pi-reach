export class AttachmentStoreError extends Error {
    code;
    retryable;
    constructor(code, retryable = false) {
        super(`Attachment operation failed (${code}).`);
        this.code = code;
        this.retryable = retryable;
        this.name = "AttachmentStoreError";
    }
}
export function storeError(error) {
    if (error instanceof AttachmentStoreError)
        return error;
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
    return new AttachmentStoreError(code === "ENOSPC" ? "no_space" : "io_error", true);
}
export function nodeErrorHasCode(error, code) {
    return typeof error === "object" && error !== null && "code" in error && error.code === code;
}
//# sourceMappingURL=types.js.map