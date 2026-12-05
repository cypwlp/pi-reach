import type { FileHandle } from "node:fs/promises";
import { type Dimensions } from "./image-structure.js";
type Preview = ({
    kind: "image";
} & Dimensions) | {
    kind: "text";
} | {
    kind: "none";
};
type Inspection = {
    mimeType: string;
    preview: Preview;
};
/** 有界头识别不是完整解码认证；HTML/SVG 与所有文本都只能由消费端转义显示。 */
export declare function inspectFile(handle: FileHandle, byteLength: number, fileName: string): Promise<Inspection>;
export {};
