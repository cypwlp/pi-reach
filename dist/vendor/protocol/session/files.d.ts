import { z } from "zod";
import type { TimelineEvent } from "./schema.js";
/** custom_type of the published-file metadata custom event payload. */
export declare const PUBLISHED_FILE_TYPE: "pi-reach:published-file-v1";
/** Hard ceiling for one published file's original bytes; also the total transfer size. */
export declare const FILE_MAX_BYTES: number;
/** Decoded bytes carried by one read chunk. */
export declare const FILE_CHUNK_BYTES: number;
/** Largest image the client may fetch automatically for preview. */
export declare const FILE_AUTO_IMAGE_BYTES: number;
/** Total decoded pixels allowed for an image preview. */
export declare const FILE_MAX_IMAGE_PIXELS = 20000000;
/** Decoded byte length of a canonical Base64 string, or null when it is not canonical. */
export declare function canonicalBase64ByteLength(value: string): number | null;
/**
 * Read-chunk payload; canonical Base64 whose decoded size is 0..64 KiB. The empty
 * value is only valid for the empty final chunk of a zero-length file.
 */
export declare const fileChunkDataSchema: z.ZodString;
/** Display-only file name; never used to derive a path. Rejects NUL and control characters. */
export declare const fileFileNameSchema: z.ZodString;
export declare const fileMimeSchema: z.ZodString;
/** 0 is a valid original size (empty files are still readable). */
export declare const fileByteLengthSchema: z.ZodNumber;
export declare const fileSha256Schema: z.ZodString;
/** Read offset inside the original file; never a byte range. */
export declare const fileOffsetSchema: z.ZodNumber;
/** Fixed local failure codes; they never carry paths, exception text or retry hints. */
export declare const fileErrorCodeSchema: z.ZodEnum<{
    not_available: "not_available";
    permission_denied: "permission_denied";
    not_regular_file: "not_regular_file";
    too_large: "too_large";
    file_changed: "file_changed";
    invalid_transfer: "invalid_transfer";
    offset_mismatch: "offset_mismatch";
    busy: "busy";
    io_error: "io_error";
}>;
export type FileErrorCode = z.infer<typeof fileErrorCodeSchema>;
export declare const publishedFileMetadataSchema: z.ZodObject<{
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    tool_call_id: z.ZodString;
}, z.core.$strict>;
export type PublishedFileMetadata = z.infer<typeof publishedFileMetadataSchema>;
/** Wires the metadata to its custom entry id; `publication_id` is never duplicated in `data`. */
export declare const publishedFileDescriptorSchema: z.ZodObject<{
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    tool_call_id: z.ZodString;
    publication_id: z.ZodString;
}, z.core.$strict>;
export type PublishedFileDescriptor = z.infer<typeof publishedFileDescriptorSchema>;
/**
 * Wire payload of the published-file custom event. `source_path` and the local
 * `group_id` stay outside the wire metadata and are rejected here as unknown fields.
 */
export declare const publishedFilePayloadSchema: z.ZodObject<{
    custom_type: z.ZodLiteral<"pi-reach:published-file-v1">;
    data: z.ZodObject<{
        file_name: z.ZodString;
        mime_type: z.ZodString;
        byte_length: z.ZodNumber;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export type PublishedFilePayload = z.infer<typeof publishedFilePayloadSchema>;
/** Server-advertised preview capability for the current file content. */
export declare const filePreviewSchema: z.ZodUnion<readonly [z.ZodObject<{
    kind: z.ZodLiteral<"image">;
    width: z.ZodNumber;
    height: z.ZodNumber;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"text">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"none">;
}, z.core.$strict>]>;
export type FilePreview = z.infer<typeof filePreviewSchema>;
/** Resolves a published file from a `custom` timeline event; `publication_id` is the event id. */
export declare function publishedFileFromEvent(event: TimelineEvent): PublishedFileDescriptor | null;
