import { z } from "zod";
/** Hard per-file upload ceiling; also the maximum decoded original size. */
export declare const ATTACHMENT_MAX_FILE_BYTES: number;
/** Hard per-message ceiling across every descriptor in one metadata record. */
export declare const ATTACHMENT_MAX_MESSAGE_BYTES: number;
export declare const ATTACHMENT_MAX_COUNT = 10;
export declare const ATTACHMENT_CHUNK_BYTES: number;
export declare const ATTACHMENT_MAX_IN_FLIGHT = 2;
export declare const ATTACHMENT_PREVIEW_MAX_BYTES: number;
export declare const ATTACHMENT_PREVIEW_MAX_DIMENSION = 320;
/** custom_type used by the display-only attachment metadata custom event payload. */
export declare const ATTACHMENT_METADATA_TYPE: "pi-reach:attachments-v1";
/** custom_type used by the branch-anchored metadata/message binding custom event payload. */
export declare const ATTACHMENT_MESSAGE_TYPE: "pi-reach:attachment-message-v1";
/**
 * Chunk payload for `attachment_chunk`; canonical Base64 whose decoded size is 1..64 KiB.
 * Declared only as a codec-level constraint; the offset contract is enforced by the store.
 */
export declare const attachmentChunkDataSchema: z.ZodString;
/** Display-only file name; never used to derive a path. Rejects NUL and control characters. */
export declare const attachmentFileNameSchema: z.ZodString;
export declare const attachmentSha256Schema: z.ZodString;
/** 0 is a valid original size (empty files still upload). */
export declare const attachmentByteLengthSchema: z.ZodNumber;
export declare const attachmentPreviewSchema: z.ZodObject<{
    mime_type: z.ZodLiteral<"image/jpeg">;
    data: z.ZodString;
    byte_length: z.ZodNumber;
    width: z.ZodNumber;
    height: z.ZodNumber;
}, z.core.$strict>;
export type AttachmentPreview = z.infer<typeof attachmentPreviewSchema>;
export declare const attachmentDescriptorSchema: z.ZodObject<{
    attachment_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    sha256: z.ZodString;
    preview: z.ZodOptional<z.ZodObject<{
        mime_type: z.ZodLiteral<"image/jpeg">;
        data: z.ZodString;
        byte_length: z.ZodNumber;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type AttachmentDescriptor = z.infer<typeof attachmentDescriptorSchema>;
export declare const attachmentIdsSchema: z.ZodArray<z.ZodString>;
/** Display metadata carried in a `custom` timeline payload; never enters model input. */
export declare const attachmentMetadataSchema: z.ZodObject<{
    version: z.ZodLiteral<1>;
    client_request_id: z.ZodString;
    sender_ref: z.ZodString;
    text: z.ZodString;
    attachments: z.ZodArray<z.ZodObject<{
        attachment_id: z.ZodString;
        file_name: z.ZodString;
        mime_type: z.ZodString;
        byte_length: z.ZodNumber;
        sha256: z.ZodString;
        preview: z.ZodOptional<z.ZodObject<{
            mime_type: z.ZodLiteral<"image/jpeg">;
            data: z.ZodString;
            byte_length: z.ZodNumber;
            width: z.ZodNumber;
            height: z.ZodNumber;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type AttachmentMetadata = z.infer<typeof attachmentMetadataSchema>;
/** Binds a metadata record to the committed message id so branches keep their attachment ancestor. */
export declare const attachmentMessageBindingSchema: z.ZodObject<{
    version: z.ZodLiteral<1>;
    client_request_id: z.ZodString;
    sender_ref: z.ZodString;
    message_id: z.ZodString;
}, z.core.$strict>;
export type AttachmentMessageBinding = z.infer<typeof attachmentMessageBindingSchema>;
