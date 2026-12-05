import { handleAttachmentFrame, isAttachmentFrame } from "./attachment_binding.js";
import { isFileFrame } from "./file_binding.js";
export function createSessionFrameRouter(options) {
    return (ownerId, frame) => {
        const binding = options.getBinding(ownerId);
        if (!binding)
            return;
        const send = (frames) => {
            if (options.getBinding(ownerId) !== binding)
                return;
            for (const response of frames)
                binding.channel.sendV2(response);
        };
        if (isFileFrame(frame)) {
            void options.files.handle(frame, ownerId, binding).then(send);
            return;
        }
        if (isAttachmentFrame(frame)) {
            void handleAttachmentFrame(options.getAttachments(), binding.service, ownerId, frame).then(send);
            return;
        }
        send(binding.service.handle(frame));
    };
}
//# sourceMappingURL=session_frame_router.js.map