import { type ClientFrame, type ServerFrame } from "../vendor/protocol/session/index.js";
export type FileScope = {
    ownerId: string;
    channelId: string;
    runtimeId: string;
    sessionId: string;
    generation: number;
};
type Request = Extract<ClientFrame, {
    type: "file_open" | "file_attachment_open" | "file_read" | "file_close";
}>;
type Response = Extract<ServerFrame, {
    type: "file_opened" | "file_chunk" | "file_closed" | "file_error";
}>;
export type FileSource = {
    kind: "publication" | "attachment";
    id: string;
};
/** 附件来源另带上传时记录的名称、长度和摘要；发布文件只有源路径。 */
export type ResolvedFile = {
    sourcePath: string;
    fileName?: string;
    byteLength?: number;
    sha256?: string;
};
type Options = {
    resolve: (scope: FileScope, source: FileSource) => ResolvedFile | null | Promise<ResolvedFile | null>;
    isCurrent: (scope: FileScope) => boolean;
    idleMs?: number;
    maxResources?: number;
};
/** 所有异步任务共享额度；失效不等于内核 I/O 已停止或句柄已关闭。 */
export declare class FileReaderRuntime {
    private readonly options;
    private readonly resources;
    private readonly opens;
    private readonly idleMs;
    private readonly maxResources;
    private timer?;
    private timerDeadline?;
    private disposed;
    constructor(options: Options);
    get resourceCount(): number;
    private reserve;
    private schedule;
    private invalidate;
    private assertCurrent;
    private eligible;
    private checked;
    private release;
    private closeHandle;
    private cleanup;
    private finish;
    private reply;
    private failure;
    handle(frame: Request, suppliedScope: FileScope): Promise<Response>;
    private open;
    private openResponse;
    private openTask;
    private verify;
    private readTask;
    private read;
    inspectForPublication(path: string): Promise<{
        sourcePath: string;
        fileName: string;
        mimeType: string;
        byteLength: number;
    }>;
    private inspectTask;
    closeWhere(predicate: (scope: FileScope) => boolean): Promise<void>;
    dispose(): Promise<void>;
}
export {};
