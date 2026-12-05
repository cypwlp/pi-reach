import type { SessionManager, ToolDefinition } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
declare const parameters: Type.TObject<{
    path: Type.TString;
}>;
export type PublishFileToolOptions = {
    getManager: () => SessionManager | null;
    isCurrent: () => boolean;
    getGeneration: () => number;
    getGroupId: () => string | null;
    /** 仅在共享资源账目中完成 inspection 并关闭句柄后 resolve。 */
    inspect: (absolutePath: string) => Promise<{
        sourcePath: string;
        fileName: string;
        mimeType: string;
        byteLength: number;
    }>;
};
export type PublishFileToolDetails = {
    publication_id: string;
};
export declare function createPublishFileTool(options: PublishFileToolOptions): ToolDefinition<typeof parameters, PublishFileToolDetails>;
export {};
