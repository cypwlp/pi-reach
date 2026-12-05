import { type Stats } from "node:fs";
import { type FileHandle } from "node:fs/promises";
export declare function assertDirectories(directory: string): void;
export declare function ensurePrivateDirectory(directory: string): void;
export interface OwnedDirectory {
    path: string;
    inode?: number;
    device?: number;
}
/** mkdir 与 identity 获取同步相邻；既有目录绝不成为本次上传的资源。 */
export declare function createOwnedDirectory(path: string, recordCreated: (directory: OwnedDirectory) => void): OwnedDirectory;
export declare function assertOwnedDirectory(directory: OwnedDirectory): void;
/** 只移除仍归本次上传所有的空目录，绝不递归删除或接管替换目录。 */
export declare function removeOwnedDirectory(directory: OwnedDirectory): void;
export declare function assertRegularFile(path: string): Stats;
export declare function createPrivateFile(path: string): Promise<FileHandle>;
export declare function readPrivateFile(path: string, maximumBytes: number): Promise<string>;
