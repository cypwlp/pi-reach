import type { ClientFrame } from "../protocol/v2/index.js";
import type { AttachmentStore } from "../attachments/store.js";
import type { OwnerBinding } from "./create_owner_binding.js";
import { FileBinding } from "./file_binding.js";
type RouterOptions = {
    getBinding: (ownerId: string) => OwnerBinding | undefined;
    getAttachments: () => AttachmentStore;
    files: FileBinding;
};
export declare function createSessionFrameRouter(options: RouterOptions): (ownerId: string, frame: ClientFrame) => void;
export {};
