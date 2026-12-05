import type { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ClientFrame, ServerFrame } from "../protocol/v2/index.js";
import { FileReaderRuntime } from "../files/reader.js";
import type { OwnerBinding } from "./create_owner_binding.js";
type FileFrame = Extract<ClientFrame, {
    type: "file_open" | "file_attachment_open" | "file_read" | "file_close";
}>;
type BindingOptions = {
    runtimeId: string;
    attachmentRoot?: string;
    getManager: () => SessionManager | null;
    getBinding: (ownerId: string) => OwnerBinding | undefined;
};
export declare function isFileFrame(frame: ClientFrame): frame is FileFrame;
/** 发布文件与已发送附件共用资格检查与读取账目；会话代际只在真实 reset 推进，不随普通 leaf 变化。 */
export declare class FileBinding {
    private readonly options;
    generation: number;
    readonly reader: FileReaderRuntime;
    private readonly attachments;
    constructor(options: BindingOptions);
    private isCurrent;
    handle(frame: FileFrame, ownerId: string, binding: OwnerBinding): Promise<ServerFrame[]>;
    closeOwner(ownerId: string): void;
    invalidate(): void;
}
export {};
