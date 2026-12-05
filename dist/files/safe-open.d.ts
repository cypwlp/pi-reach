import { type BigIntStats } from "node:fs";
import { type FileHandle } from "node:fs/promises";
export type FileAccessCode = "not_available" | "permission_denied" | "not_regular_file" | "too_large" | "file_changed" | "io_error";
export declare class FileAccessError extends Error {
    readonly code: FileAccessCode;
    /** 仅当关闭失败时由调用者接管并重试回收；不能把该资源计作已释放。 */
    handle?: FileHandle;
    closeError?: unknown;
    constructor(code: FileAccessCode);
}
/**
 * 返回的句柄由调用者关闭。路径检查不提供原子文件快照；后续读取仍须核验同一句柄属性。
 * NONBLOCK 防普通文件被 FIFO 替换时阻塞，不提供恶意文件系统内核 I/O 的硬取消。
 */
export declare function openSourceFile(path: string, options: {
    resolveLinks: boolean;
    maxBytes: number;
}): Promise<{
    handle: FileHandle;
    path: string;
    stat: BigIntStats;
}>;
