/** 上传写入与原件取回共用的默认根目录；测试可另传 rootDir。 */
export declare function defaultAttachmentRoot(): string;
export declare function localDateDirectory(date: Date): string;
export declare function safeAttachmentFileName(original: string): string;
/** attachmentId 只来自服务端 randomUUID，不接受客户端提供的目录组件。 */
export declare function attachmentStoragePath(root: string, attachmentId: string, originalName: string, date: Date): string;
