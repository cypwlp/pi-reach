import { AttachmentSourceResolver } from "../files/attachment-source.js";
import { collectPublications } from "../files/publications.js";
import { FileReaderRuntime } from "../files/reader.js";
export function isFileFrame(frame) {
    return frame.type === "file_open" || frame.type === "file_attachment_open" || frame.type === "file_read" || frame.type === "file_close";
}
/** 发布文件与已发送附件共用资格检查与读取账目；会话代际只在真实 reset 推进，不随普通 leaf 变化。 */
export class FileBinding {
    options;
    generation = 0;
    reader;
    attachments;
    constructor(options) {
        this.options = options;
        this.attachments = new AttachmentSourceResolver(options.attachmentRoot);
        this.reader = new FileReaderRuntime({
            isCurrent: (scope) => this.isCurrent(scope),
            resolve: (scope, source) => {
                const manager = options.getManager();
                if (!manager || !this.isCurrent(scope))
                    return null;
                if (source.kind === "attachment")
                    return this.attachments.resolve(manager, source.id);
                const publication = collectPublications(manager).get(source.id);
                return publication ? { sourcePath: publication.sourcePath } : null;
            },
        });
    }
    isCurrent(scope) {
        const binding = this.options.getBinding(scope.ownerId);
        return scope.generation === this.generation && scope.runtimeId === this.options.runtimeId
            && this.options.getManager()?.getSessionId() === scope.sessionId
            && binding?.service.sessionId === scope.sessionId;
    }
    async handle(frame, ownerId, binding) {
        const invalid = binding.service.validateRequest(frame);
        if (invalid)
            return [invalid];
        const response = await this.reader.handle(frame, {
            ownerId, channelId: frame.channel_id, sessionId: frame.session_id,
            runtimeId: this.options.runtimeId, generation: this.generation,
        });
        const changed = binding.service.validateRequest(frame);
        return [changed ?? response];
    }
    closeOwner(ownerId) {
        void this.reader.closeWhere((scope) => scope.ownerId === ownerId).catch(() => undefined);
    }
    invalidate() {
        this.generation += 1;
        void this.reader.closeWhere(() => true).catch(() => undefined);
    }
}
//# sourceMappingURL=file_binding.js.map