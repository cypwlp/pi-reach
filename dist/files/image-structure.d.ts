import type { FileHandle } from "node:fs/promises";
export type Dimensions = {
    width: number;
    height: number;
};
export declare const MAX_INSPECTION_READS = 4096;
/** 只读取结构元数据；压缩数据按长度跳过，不认证像素内容或 CRC。 */
export declare class ImageStructureReader {
    private readonly handle;
    readonly head: Buffer;
    readonly byteLength: number;
    private reads;
    private steps;
    private metadataBytes;
    constructor(handle: FileHandle, head: Buffer, byteLength: number, reads: number);
    step(): boolean;
    get(position: number, length: number): Promise<Buffer | undefined>;
}
export declare function staticPng(reader: ImageStructureReader): Promise<Dimensions | undefined>;
export declare function staticWebp(reader: ImageStructureReader): Promise<Dimensions | undefined>;
export declare function staticGif(head: Buffer, byteLength: number): Dimensions | undefined;
