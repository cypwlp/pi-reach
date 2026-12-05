import { type SessionManager } from "@earendil-works/pi-coding-agent";
import { type PublishedFileMetadata } from "../vendor/protocol/session/index.js";
import { z } from "zod";
export declare const PUBLISHED_FILE_TOOL_NAME: "publish_file";
export type ConfirmedPublication = {
    id: string;
    sourcePath: string;
    metadata: PublishedFileMetadata;
    groupId?: string;
    timestamp: number;
    branchPosition: number;
};
/** 只存于原生 custom；不能把此 schema 当作 wire payload。 */
export declare const publicationDataSchema: z.ZodObject<{
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    tool_call_id: z.ZodString;
    source_path: z.ZodString;
    group_id: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
/**
 * 原生成功 toolResult 是确认点，且 custom/result 两者均须已落盘。
 * 失败 append 留下的内部孤立记录无资格；不尝试回滚 SDK 的 append-only 树。
 */
export declare function collectPublications(manager: SessionManager): Map<string, ConfirmedPublication>;
