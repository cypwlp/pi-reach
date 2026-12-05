import { z } from "zod";
import type { TimelineEvent, TimelinePartial } from "./schema.js";
export declare const pairRequestFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"pair_request">;
    id: z.ZodString;
    code: z.ZodString;
    device_name: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const sessionHelloFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"session_hello">;
    id: z.ZodString;
    channel_id: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const extensionInfoRequestFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"extension_info_request">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const userMessageFrameSchema: z.ZodObject<{
    client_request_id: z.ZodString;
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    attachment_ids: z.ZodOptional<z.ZodArray<z.ZodString>>;
    streaming_behavior: z.ZodOptional<z.ZodLiteral<"steer">>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const userMessageStatusRequestFrameSchema: z.ZodObject<{
    client_request_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_status_request">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const userMessageObservedFrameSchema: z.ZodObject<{
    client_request_id: z.ZodString;
    message_id: z.ZodString;
    status: z.ZodLiteral<"committed">;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_observed">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const sessionSyncFrameSchema: z.ZodObject<{
    before: z.ZodNullable<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_sync">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const pingFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"ping">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const cancelFrameSchema: z.ZodObject<{
    group_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"cancel">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const sessionNewFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_new">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const sessionCompactFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_compact">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const modelSetFrameSchema: z.ZodObject<{
    provider: z.ZodString;
    model_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"model_set">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const thinkingSetFrameSchema: z.ZodObject<{
    level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"thinking_set">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const listModelsFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"list_models">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const queuedMessageSetFrameSchema: z.ZodObject<{
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_set">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const queuedMessageClearFrameSchema: z.ZodObject<{
    target_id: z.ZodOptional<z.ZodString>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_clear">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const queuedMessageSteerFrameSchema: z.ZodObject<{
    target_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_steer">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const approveToolFrameSchema: z.ZodObject<{
    tool_call_id: z.ZodString;
    decision: z.ZodEnum<{
        allow: "allow";
        deny: "deny";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"approve_tool">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentCapabilitiesRequestFrameSchema: z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_capabilities_request">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentBeginFrameSchema: z.ZodObject<{
    upload_id: z.ZodString;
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
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_begin">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentChunkFrameSchema: z.ZodObject<{
    upload_id: z.ZodString;
    offset: z.ZodNumber;
    data_base64: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_chunk">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentFinishFrameSchema: z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_finish">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentStatusRequestFrameSchema: z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_status_request">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentCancelFrameSchema: z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_cancel">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const attachmentDiscardFrameSchema: z.ZodObject<{
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_discard">;
    id: z.ZodString;
}, z.core.$strict>;
export declare const fileOpenFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_open">;
    id: z.ZodString;
    publication_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
/** Opens a sent attachment original; the id is only a lookup key, never a path component. */
export declare const fileAttachmentOpenFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_attachment_open">;
    id: z.ZodString;
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const fileReadFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_read">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const fileCloseFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_close">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const pairOkFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"pair_ok">;
    in_reply_to: z.ZodString;
    session_name: z.ZodString;
    session_started_at: z.ZodNumber;
    endpoint_id: z.ZodString;
    harness: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        version: z.ZodString;
    }, z.core.$strict>>;
    hostname: z.ZodOptional<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const pairErrorFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"pair_error">;
    in_reply_to: z.ZodString;
    code: z.ZodEnum<{
        token_expired: "token_expired";
        token_consumed: "token_consumed";
        token_unknown: "token_unknown";
        internal_error: "internal_error";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const sessionReadyFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"session_ready">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    head_seq: z.ZodNumber;
    self_sender_ref: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const extensionInfoFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"extension_info">;
    in_reply_to: z.ZodString;
    version: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const userMessageStartedFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"user_message_started">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    message: z.ZodObject<{
        id: z.ZodString;
        group_id: z.ZodString;
        blocks: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"text">;
            text: z.ZodString;
            truncated: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            data: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            byte_length: z.ZodNumber;
            omitted: z.ZodLiteral<true>;
        }, z.core.$strict>]>]>>;
        origin: z.ZodEnum<{
            unknown: "unknown";
            pwa: "pwa";
            extension: "extension";
        }>;
        sender_ref: z.ZodOptional<z.ZodString>;
        delivery: z.ZodEnum<{
            unknown: "unknown";
            normal: "normal";
            queued: "queued";
        }>;
    }, z.core.$strict>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const userMessageStatusFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"received">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"accepted">;
    message_id: z.ZodOptional<z.ZodString>;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"committed">;
    message_id: z.ZodString;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"unknown_delivery">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"rejected">;
    code: z.ZodEnum<{
        queue_full: "queue_full";
        invalid_target: "invalid_target";
        unavailable: "unavailable";
    }>;
    retryable: z.ZodBoolean;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"not_found">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const timelineEventFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"timeline_event">;
    target_channel_id: z.ZodOptional<z.ZodString>;
    event: z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const timelinePartialFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"assistant">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"thinking">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    target_channel_id: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    representation: z.ZodLiteral<"summary">;
    summary: z.ZodObject<{
        action: z.ZodEnum<{
            search: "search";
            read: "read";
            write: "write";
            edit: "edit";
            execute: "execute";
            other: "other";
        }>;
        command: z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
        query: z.ZodOptional<z.ZodString>;
        offset: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    args: z.ZodOptional<z.ZodType<import("./schema.js").JsonValue, unknown, z.core.$ZodTypeInternals<import("./schema.js").JsonValue, unknown>>>;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>]>;
export declare const timelineEventFragmentFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"timeline_event_fragment">;
    event_id: z.ZodString;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    final: z.ZodBoolean;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const sessionHistoryChunkFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    final_chunk: z.ZodLiteral<false>;
    next_before: z.ZodOptional<z.ZodNever>;
    eos: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<true>;
    next_before: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<false>;
    next_before: z.ZodNumber;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const protocolErrorFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    target_channel_id: z.ZodString;
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const resetFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"reset">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    reason: z.ZodEnum<{
        session_replaced: "session_replaced";
        invalid_cursor: "invalid_cursor";
        branch_changed: "branch_changed";
        conflict: "conflict";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const pongFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"pong">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const cancelledFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const actionOkFrameSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    action: z.ZodLiteral<"model_set">;
    model: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"thinking_set">;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_new">;
    session_id: z.ZodString;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_compact">;
    phase: z.ZodEnum<{
        cancelled: "cancelled";
        accepted: "accepted";
        completed: "completed";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>], "action">;
export declare const compactionActivityFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"compaction_activity">;
    status: z.ZodEnum<{
        running: "running";
        cancelled: "cancelled";
        completed: "completed";
        failed: "failed";
    }>;
    reason: z.ZodEnum<{
        manual: "manual";
        threshold: "threshold";
        overflow: "overflow";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const actionErrorFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"action_error">;
    in_reply_to: z.ZodString;
    action: z.ZodEnum<{
        session_new: "session_new";
        session_compact: "session_compact";
        model_set: "model_set";
        thinking_set: "thinking_set";
    }>;
    error: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const modelsListFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"models_list">;
    in_reply_to: z.ZodString;
    models: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    current: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const queuedMessageStateFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"queued_message_state">;
    snapshot_id: z.ZodString;
    chunk_index: z.ZodNumber;
    final: z.ZodBoolean;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        images: z.ZodOptional<z.ZodArray<z.ZodObject<{
            data: z.ZodString;
            mime: z.ZodString;
        }, z.core.$strict>>>;
        sender_ref: z.ZodOptional<z.ZodString>;
        editable: z.ZodBoolean;
        created_at: z.ZodNumber;
    }, z.core.$strict>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const byeFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"bye">;
    reason: z.ZodEnum<{
        peer_stop: "peer_stop";
        session_replaced: "session_replaced";
        shutdown: "shutdown";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const attachmentCapabilitiesFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"attachment_capabilities">;
    max_file_bytes: z.ZodLiteral<number>;
    max_message_bytes: z.ZodLiteral<number>;
    max_attachments: z.ZodLiteral<10>;
    chunk_bytes: z.ZodLiteral<number>;
    max_in_flight: z.ZodLiteral<2>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const attachmentStateFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"receiving">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"complete">;
    attachment: z.ZodObject<{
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
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const attachmentErrorCodeSchema: z.ZodEnum<{
    cancelled: "cancelled";
    too_large: "too_large";
    offset_mismatch: "offset_mismatch";
    busy: "busy";
    io_error: "io_error";
    not_found: "not_found";
    invalid_scope: "invalid_scope";
    invalid_upload: "invalid_upload";
    no_space: "no_space";
    integrity_mismatch: "integrity_mismatch";
}>;
export declare const attachmentDiscardedFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"attachment_discarded">;
    attachment_id: z.ZodString;
    status: z.ZodEnum<{
        cancelled: "cancelled";
        retained: "retained";
    }>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const attachmentErrorFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"attachment_error">;
    upload_id: z.ZodOptional<z.ZodString>;
    attachment_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        offset_mismatch: "offset_mismatch";
        busy: "busy";
        io_error: "io_error";
        not_found: "not_found";
        invalid_scope: "invalid_scope";
        invalid_upload: "invalid_upload";
        no_space: "no_space";
        integrity_mismatch: "integrity_mismatch";
    }>;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
/** Exactly one source id echoes the open request; both or neither fail closed. */
export declare const fileOpenedFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    publication_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    attachment_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
/** Final chunks carry the transfer digest; only a zero-length file has an empty final chunk. */
export declare const fileChunkFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const fileClosedFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_closed">;
    transfer_id: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const fileErrorFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"file_error">;
    transfer_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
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
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const toolDetailsOpenFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"tool_details_open">;
    id: z.ZodString;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const toolDetailsCloseFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"tool_details_close">;
    id: z.ZodString;
    subscription_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const toolDetailsChunkFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const toolDetailsErrorFrameSchema: z.ZodObject<{
    type: z.ZodLiteral<"tool_details_error">;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        busy: "busy";
        unavailable: "unavailable";
        not_found: "not_found";
    }>;
    terminal: z.ZodBoolean;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>;
export declare const clientFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"pair_request">;
    id: z.ZodString;
    code: z.ZodString;
    device_name: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"session_hello">;
    id: z.ZodString;
    channel_id: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"extension_info_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    attachment_ids: z.ZodOptional<z.ZodArray<z.ZodString>>;
    streaming_behavior: z.ZodOptional<z.ZodLiteral<"steer">>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_status_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    message_id: z.ZodString;
    status: z.ZodLiteral<"committed">;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_observed">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    before: z.ZodNullable<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_sync">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"ping">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    group_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"cancel">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_new">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_compact">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    provider: z.ZodString;
    model_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"model_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"thinking_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"list_models">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    target_id: z.ZodOptional<z.ZodString>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_clear">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    target_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_steer">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    tool_call_id: z.ZodString;
    decision: z.ZodEnum<{
        allow: "allow";
        deny: "deny";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"approve_tool">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_capabilities_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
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
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_begin">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    offset: z.ZodNumber;
    data_base64: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_chunk">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_finish">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_status_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_cancel">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_discard">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_open">;
    id: z.ZodString;
    publication_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_attachment_open">;
    id: z.ZodString;
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_read">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_close">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_open">;
    id: z.ZodString;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_close">;
    id: z.ZodString;
    subscription_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const serverFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"pair_ok">;
    in_reply_to: z.ZodString;
    session_name: z.ZodString;
    session_started_at: z.ZodNumber;
    endpoint_id: z.ZodString;
    harness: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        version: z.ZodString;
    }, z.core.$strict>>;
    hostname: z.ZodOptional<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"pair_error">;
    in_reply_to: z.ZodString;
    code: z.ZodEnum<{
        token_expired: "token_expired";
        token_consumed: "token_consumed";
        token_unknown: "token_unknown";
        internal_error: "internal_error";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"session_ready">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    head_seq: z.ZodNumber;
    self_sender_ref: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"extension_info">;
    in_reply_to: z.ZodString;
    version: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"user_message_started">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    message: z.ZodObject<{
        id: z.ZodString;
        group_id: z.ZodString;
        blocks: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"text">;
            text: z.ZodString;
            truncated: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            data: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            byte_length: z.ZodNumber;
            omitted: z.ZodLiteral<true>;
        }, z.core.$strict>]>]>>;
        origin: z.ZodEnum<{
            unknown: "unknown";
            pwa: "pwa";
            extension: "extension";
        }>;
        sender_ref: z.ZodOptional<z.ZodString>;
        delivery: z.ZodEnum<{
            unknown: "unknown";
            normal: "normal";
            queued: "queued";
        }>;
    }, z.core.$strict>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"received">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"accepted">;
    message_id: z.ZodOptional<z.ZodString>;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"committed">;
    message_id: z.ZodString;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"unknown_delivery">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"rejected">;
    code: z.ZodEnum<{
        queue_full: "queue_full";
        invalid_target: "invalid_target";
        unavailable: "unavailable";
    }>;
    retryable: z.ZodBoolean;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"not_found">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"timeline_event">;
    target_channel_id: z.ZodOptional<z.ZodString>;
    event: z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"assistant">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"thinking">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    target_channel_id: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    representation: z.ZodLiteral<"summary">;
    summary: z.ZodObject<{
        action: z.ZodEnum<{
            search: "search";
            read: "read";
            write: "write";
            edit: "edit";
            execute: "execute";
            other: "other";
        }>;
        command: z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
        query: z.ZodOptional<z.ZodString>;
        offset: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    args: z.ZodOptional<z.ZodType<import("./schema.js").JsonValue, unknown, z.core.$ZodTypeInternals<import("./schema.js").JsonValue, unknown>>>;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"timeline_event_fragment">;
    event_id: z.ZodString;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    final: z.ZodBoolean;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    final_chunk: z.ZodLiteral<false>;
    next_before: z.ZodOptional<z.ZodNever>;
    eos: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<true>;
    next_before: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<false>;
    next_before: z.ZodNumber;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodUnion<readonly [z.ZodObject<{
    target_channel_id: z.ZodString;
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"reset">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    reason: z.ZodEnum<{
        session_replaced: "session_replaced";
        invalid_cursor: "invalid_cursor";
        branch_changed: "branch_changed";
        conflict: "conflict";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"pong">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    action: z.ZodLiteral<"model_set">;
    model: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"thinking_set">;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_new">;
    session_id: z.ZodString;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_compact">;
    phase: z.ZodEnum<{
        cancelled: "cancelled";
        accepted: "accepted";
        completed: "completed";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>], "action">, z.ZodObject<{
    type: z.ZodLiteral<"action_error">;
    in_reply_to: z.ZodString;
    action: z.ZodEnum<{
        session_new: "session_new";
        session_compact: "session_compact";
        model_set: "model_set";
        thinking_set: "thinking_set";
    }>;
    error: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"compaction_activity">;
    status: z.ZodEnum<{
        running: "running";
        cancelled: "cancelled";
        completed: "completed";
        failed: "failed";
    }>;
    reason: z.ZodEnum<{
        manual: "manual";
        threshold: "threshold";
        overflow: "overflow";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"models_list">;
    in_reply_to: z.ZodString;
    models: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    current: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"queued_message_state">;
    snapshot_id: z.ZodString;
    chunk_index: z.ZodNumber;
    final: z.ZodBoolean;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        images: z.ZodOptional<z.ZodArray<z.ZodObject<{
            data: z.ZodString;
            mime: z.ZodString;
        }, z.core.$strict>>>;
        sender_ref: z.ZodOptional<z.ZodString>;
        editable: z.ZodBoolean;
        created_at: z.ZodNumber;
    }, z.core.$strict>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"bye">;
    reason: z.ZodEnum<{
        peer_stop: "peer_stop";
        session_replaced: "session_replaced";
        shutdown: "shutdown";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_capabilities">;
    max_file_bytes: z.ZodLiteral<number>;
    max_message_bytes: z.ZodLiteral<number>;
    max_attachments: z.ZodLiteral<10>;
    chunk_bytes: z.ZodLiteral<number>;
    max_in_flight: z.ZodLiteral<2>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"receiving">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"complete">;
    attachment: z.ZodObject<{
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
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_error">;
    upload_id: z.ZodOptional<z.ZodString>;
    attachment_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        offset_mismatch: "offset_mismatch";
        busy: "busy";
        io_error: "io_error";
        not_found: "not_found";
        invalid_scope: "invalid_scope";
        invalid_upload: "invalid_upload";
        no_space: "no_space";
        integrity_mismatch: "integrity_mismatch";
    }>;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_discarded">;
    attachment_id: z.ZodString;
    status: z.ZodEnum<{
        cancelled: "cancelled";
        retained: "retained";
    }>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    publication_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    attachment_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodUnion<readonly [z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"file_closed">;
    transfer_id: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_error">;
    transfer_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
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
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_error">;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        busy: "busy";
        unavailable: "unavailable";
        not_found: "not_found";
    }>;
    terminal: z.ZodBoolean;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const ClientFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"pair_request">;
    id: z.ZodString;
    code: z.ZodString;
    device_name: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"session_hello">;
    id: z.ZodString;
    channel_id: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"extension_info_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    attachment_ids: z.ZodOptional<z.ZodArray<z.ZodString>>;
    streaming_behavior: z.ZodOptional<z.ZodLiteral<"steer">>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_status_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    client_request_id: z.ZodString;
    message_id: z.ZodString;
    status: z.ZodLiteral<"committed">;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"user_message_observed">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    before: z.ZodNullable<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_sync">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"ping">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    group_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"cancel">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_new">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"session_compact">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    provider: z.ZodString;
    model_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"model_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"thinking_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"list_models">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    text: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        data: z.ZodString;
        mime: z.ZodString;
    }, z.core.$strict>>>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_set">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    target_id: z.ZodOptional<z.ZodString>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_clear">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    target_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"queued_message_steer">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    tool_call_id: z.ZodString;
    decision: z.ZodEnum<{
        allow: "allow";
        deny: "deny";
    }>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"approve_tool">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_capabilities_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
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
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_begin">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    offset: z.ZodNumber;
    data_base64: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_chunk">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_finish">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_status_request">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    upload_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_cancel">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"attachment_discard">;
    id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_open">;
    id: z.ZodString;
    publication_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_attachment_open">;
    id: z.ZodString;
    attachment_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_read">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_close">;
    id: z.ZodString;
    transfer_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_open">;
    id: z.ZodString;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_close">;
    id: z.ZodString;
    subscription_id: z.ZodString;
    channel_id: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const ServerFrameSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"pair_ok">;
    in_reply_to: z.ZodString;
    session_name: z.ZodString;
    session_started_at: z.ZodNumber;
    endpoint_id: z.ZodString;
    harness: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        version: z.ZodString;
    }, z.core.$strict>>;
    hostname: z.ZodOptional<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"pair_error">;
    in_reply_to: z.ZodString;
    code: z.ZodEnum<{
        token_expired: "token_expired";
        token_consumed: "token_consumed";
        token_unknown: "token_unknown";
        internal_error: "internal_error";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"session_ready">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    head_seq: z.ZodNumber;
    self_sender_ref: z.ZodString;
    tool_details: z.ZodOptional<z.ZodLiteral<1>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"extension_info">;
    in_reply_to: z.ZodString;
    version: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"user_message_started">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    message: z.ZodObject<{
        id: z.ZodString;
        group_id: z.ZodString;
        blocks: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"text">;
            text: z.ZodString;
            truncated: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            data: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"image">;
            mime_type: z.ZodString;
            byte_length: z.ZodNumber;
            omitted: z.ZodLiteral<true>;
        }, z.core.$strict>]>]>>;
        origin: z.ZodEnum<{
            unknown: "unknown";
            pwa: "pwa";
            extension: "extension";
        }>;
        sender_ref: z.ZodOptional<z.ZodString>;
        delivery: z.ZodEnum<{
            unknown: "unknown";
            normal: "normal";
            queued: "queued";
        }>;
    }, z.core.$strict>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"received">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"accepted">;
    message_id: z.ZodOptional<z.ZodString>;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"committed">;
    message_id: z.ZodString;
    group_id: z.ZodOptional<z.ZodString>;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"unknown_delivery">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"rejected">;
    code: z.ZodEnum<{
        queue_full: "queue_full";
        invalid_target: "invalid_target";
        unavailable: "unavailable";
    }>;
    retryable: z.ZodBoolean;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"not_found">;
    type: z.ZodLiteral<"user_message_status">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    client_request_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"timeline_event">;
    target_channel_id: z.ZodOptional<z.ZodString>;
    event: z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"assistant">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    kind: z.ZodLiteral<"thinking">;
    blocks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
    status: z.ZodEnum<{
        running: "running";
        delta: "delta";
    }>;
}, z.core.$strict>, z.ZodObject<{
    target_channel_id: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    representation: z.ZodLiteral<"summary">;
    summary: z.ZodObject<{
        action: z.ZodEnum<{
            search: "search";
            read: "read";
            write: "write";
            edit: "edit";
            execute: "execute";
            other: "other";
        }>;
        command: z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
        query: z.ZodOptional<z.ZodString>;
        offset: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    delta: z.ZodOptional<z.ZodString>;
    status: z.ZodEnum<{
        preparing: "preparing";
        running: "running";
        delta: "delta";
    }>;
    kind: z.ZodLiteral<"tool">;
    tool_call_id: z.ZodString;
    tool: z.ZodString;
    args: z.ZodOptional<z.ZodType<import("./schema.js").JsonValue, unknown, z.core.$ZodTypeInternals<import("./schema.js").JsonValue, unknown>>>;
    blocks: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"text">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"thinking">;
        text: z.ZodString;
        truncated: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strict>]>>>;
    protocol_version: z.ZodLiteral<2>;
    type: z.ZodLiteral<"timeline_partial">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    partial_id: z.ZodString;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"timeline_event_fragment">;
    event_id: z.ZodString;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    final: z.ZodBoolean;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    final_chunk: z.ZodLiteral<false>;
    next_before: z.ZodOptional<z.ZodNever>;
    eos: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<true>;
    next_before: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<false>;
    next_before: z.ZodNumber;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodUnion<readonly [z.ZodObject<{
    target_channel_id: z.ZodString;
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"protocol_error">;
    in_reply_to: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        too_large: "too_large";
        internal_error: "internal_error";
        protocol_upgrade_required: "protocol_upgrade_required";
        invalid_message: "invalid_message";
        unsupported_type: "unsupported_type";
        invalid_channel: "invalid_channel";
        invalid_leaf: "invalid_leaf";
        invalid_cursor: "invalid_cursor";
        reset_required: "reset_required";
    }>;
    message: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"reset">;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    reason: z.ZodEnum<{
        session_replaced: "session_replaced";
        invalid_cursor: "invalid_cursor";
        branch_changed: "branch_changed";
        conflict: "conflict";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"pong">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    action: z.ZodLiteral<"model_set">;
    model: z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"thinking_set">;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_new">;
    session_id: z.ZodString;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    action: z.ZodLiteral<"session_compact">;
    phase: z.ZodEnum<{
        cancelled: "cancelled";
        accepted: "accepted";
        completed: "completed";
    }>;
    type: z.ZodLiteral<"action_ok">;
    in_reply_to: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>], "action">, z.ZodObject<{
    type: z.ZodLiteral<"action_error">;
    in_reply_to: z.ZodString;
    action: z.ZodEnum<{
        session_new: "session_new";
        session_compact: "session_compact";
        model_set: "model_set";
        thinking_set: "thinking_set";
    }>;
    error: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"compaction_activity">;
    status: z.ZodEnum<{
        running: "running";
        cancelled: "cancelled";
        completed: "completed";
        failed: "failed";
    }>;
    reason: z.ZodEnum<{
        manual: "manual";
        threshold: "threshold";
        overflow: "overflow";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"models_list">;
    in_reply_to: z.ZodString;
    models: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    current: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        provider: z.ZodString;
        reasoning: z.ZodBoolean;
        context_window: z.ZodNumber;
        vision: z.ZodBoolean;
    }, z.core.$strict>>;
    thinking_level: z.ZodEnum<{
        off: "off";
        minimal: "minimal";
        low: "low";
        medium: "medium";
        high: "high";
        xhigh: "xhigh";
        max: "max";
    }>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"queued_message_state">;
    snapshot_id: z.ZodString;
    chunk_index: z.ZodNumber;
    final: z.ZodBoolean;
    items: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        images: z.ZodOptional<z.ZodArray<z.ZodObject<{
            data: z.ZodString;
            mime: z.ZodString;
        }, z.core.$strict>>>;
        sender_ref: z.ZodOptional<z.ZodString>;
        editable: z.ZodBoolean;
        created_at: z.ZodNumber;
    }, z.core.$strict>>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"bye">;
    reason: z.ZodEnum<{
        peer_stop: "peer_stop";
        session_replaced: "session_replaced";
        shutdown: "shutdown";
    }>;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_capabilities">;
    max_file_bytes: z.ZodLiteral<number>;
    max_message_bytes: z.ZodLiteral<number>;
    max_attachments: z.ZodLiteral<10>;
    chunk_bytes: z.ZodLiteral<number>;
    max_in_flight: z.ZodLiteral<2>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    status: z.ZodLiteral<"receiving">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"cancelled">;
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    status: z.ZodLiteral<"complete">;
    attachment: z.ZodObject<{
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
    type: z.ZodLiteral<"attachment_state">;
    upload_id: z.ZodString;
    received_bytes: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_error">;
    upload_id: z.ZodOptional<z.ZodString>;
    attachment_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        offset_mismatch: "offset_mismatch";
        busy: "busy";
        io_error: "io_error";
        not_found: "not_found";
        invalid_scope: "invalid_scope";
        invalid_upload: "invalid_upload";
        no_space: "no_space";
        integrity_mismatch: "integrity_mismatch";
    }>;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"attachment_discarded">;
    attachment_id: z.ZodString;
    status: z.ZodEnum<{
        cancelled: "cancelled";
        retained: "retained";
    }>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    upload_scope: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    publication_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    attachment_id: z.ZodString;
    type: z.ZodLiteral<"file_opened">;
    transfer_id: z.ZodString;
    file_name: z.ZodString;
    mime_type: z.ZodString;
    byte_length: z.ZodNumber;
    preview: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"image">;
        width: z.ZodNumber;
        height: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"text">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"none">;
    }, z.core.$strict>]>;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodUnion<readonly [z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    data_base64: z.ZodString;
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"file_chunk">;
    transfer_id: z.ZodString;
    offset: z.ZodNumber;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"file_closed">;
    transfer_id: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"file_error">;
    transfer_id: z.ZodOptional<z.ZodString>;
    code: z.ZodEnum<{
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
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodUnion<readonly [z.ZodObject<{
    final: z.ZodLiteral<false>;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final: z.ZodLiteral<true>;
    total_bytes: z.ZodNumber;
    sha256: z.ZodString;
    type: z.ZodLiteral<"tool_details_chunk">;
    index: z.ZodNumber;
    data_base64: z.ZodString;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>, z.ZodObject<{
    type: z.ZodLiteral<"tool_details_error">;
    code: z.ZodEnum<{
        cancelled: "cancelled";
        too_large: "too_large";
        busy: "busy";
        unavailable: "unavailable";
        not_found: "not_found";
    }>;
    terminal: z.ZodBoolean;
    retryable: z.ZodBoolean;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    group_id: z.ZodString;
    tool_ref: z.ZodObject<{
        call_entry_id: z.ZodString;
        tool_call_id: z.ZodString;
    }, z.core.$strict>;
    revision: z.ZodNumber;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export declare const SessionHistoryChunkSchema: z.ZodUnion<readonly [z.ZodObject<{
    final_chunk: z.ZodLiteral<false>;
    next_before: z.ZodOptional<z.ZodNever>;
    eos: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<true>;
    next_before: z.ZodOptional<z.ZodNever>;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>, z.ZodObject<{
    final_chunk: z.ZodLiteral<true>;
    eos: z.ZodLiteral<false>;
    next_before: z.ZodNumber;
    type: z.ZodLiteral<"session_history_chunk">;
    in_reply_to: z.ZodString;
    session_id: z.ZodString;
    leaf_id: z.ZodNullable<z.ZodString>;
    chunk_index: z.ZodNumber;
    events: z.ZodArray<z.ZodType<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown, z.core.$ZodTypeInternals<{
        kind: "user";
        message_id: string;
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "image";
            mime_type: string;
            data: string;
            byte_length: number;
        } | {
            type: "image";
            mime_type: string;
            byte_length: number;
            omitted: true;
        })[];
        origin: "unknown" | "pwa" | "extension";
        delivery: "unknown" | "normal" | "queued";
        status: "committed";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        sender_ref?: string | undefined;
        event_seq?: number | undefined;
    } | {
        status: "error" | "complete" | "interrupted";
        tool_call_id: string;
        tool: string;
        representation: "summary";
        summary: {
            action: "search" | "read" | "write" | "edit" | "execute" | "other";
            command?: string | undefined;
            path?: string | undefined;
            query?: string | undefined;
            offset?: number | undefined;
            limit?: number | undefined;
        };
        tool_ref: {
            call_entry_id: string;
            tool_call_id: string;
        };
        kind: "tool";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "assistant";
        blocks: ({
            type: "text";
            text: string;
            truncated?: true | undefined;
        } | {
            type: "thinking";
            text: string;
            truncated?: true | undefined;
        })[];
        status: "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "complete";
        result: import("./schema.js").JsonValue;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "error";
        error: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: import("./schema.js").JsonValue | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "tool";
        tool_call_id: string;
        tool: string;
        args: import("./schema.js").JsonValue;
        truncated: boolean;
        status: "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        result?: undefined;
        error?: undefined;
        event_seq?: number | undefined;
    } | {
        kind: "custom" | "compaction" | "branch_summary";
        payload: import("./schema.js").JsonValue;
        truncated: boolean;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        group_id?: string | undefined;
        event_seq?: number | undefined;
    } | {
        kind: "provider_error";
        message: string;
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    } | {
        kind: "run_end";
        status: "error" | "complete" | "interrupted";
        group_id: string;
        event_id: string;
        session_id: string;
        leaf_id: string | null;
        timestamp: number;
        event_seq?: number | undefined;
    }, unknown>>>;
    fragments: z.ZodArray<z.ZodObject<{
        event_id: z.ZodString;
        index: z.ZodNumber;
        data_base64: z.ZodString;
        final: z.ZodBoolean;
    }, z.core.$strict>>;
    target_channel_id: z.ZodString;
    protocol_version: z.ZodLiteral<2>;
}, z.core.$strict>]>;
export type ClientFrame = z.input<typeof clientFrameSchema>;
export type ServerFrame = z.infer<typeof serverFrameSchema>;
export type DirectClientFrame = Exclude<ClientFrame, {
    type: "pair_request" | "ping";
}>;
export type OwnerBroadcastServerFrame = Extract<ServerFrame, {
    type: "timeline_event" | "timeline_partial" | "timeline_event_fragment" | "queued_message_state" | "compaction_activity" | "bye";
}>;
export declare const clientFrameTypes: Set<string>;
export declare const serverFrameTypes: Set<string>;
export declare const ClientFrameTypes: Set<string>;
export declare const ServerFrameTypes: Set<string>;
export type { TimelineEvent, TimelinePartial };
