import type { SessionManager } from "@earendil-works/pi-coding-agent";
import type { AttachmentDescriptor } from "../vendor/protocol/session/index.js";
export type AttachmentSource = {
    sourcePath: string;
    fileName: string;
    byteLength: number;
    sha256: string;
};
/** 只承认当前分支上已绑定正式消息的附件；客户端提供的 ID 只用于查找。 */
export declare function branchAttachment(manager: SessionManager, attachmentId: string): AttachmentDescriptor | null;
/**
 * 原件路径不持久化，按写入规则推导：`<root>/<YYYY-MM-DD>/<id>/<安全文件名>`；
 * 早期版本为 `<root>/<sha256(sessionId)>/<id>.bin`。打开、身份与摘要校验由读取器负责。
 */
export declare class AttachmentSourceResolver {
    private readonly root;
    private readonly paths;
    constructor(root?: string);
    resolve(manager: SessionManager, attachmentId: string): Promise<AttachmentSource | null>;
    private cached;
    private remember;
    private locate;
}
