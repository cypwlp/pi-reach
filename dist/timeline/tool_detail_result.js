/** 只转发 Edit 的已执行结果；其余工具继续使用原始 content。 */
export function toolDetailResult(tool, result) {
    if (typeof result !== "object" || result === null || Array.isArray(result))
        return undefined;
    const value = result;
    const content = value.content;
    if (tool !== "edit" || typeof value.details !== "object" || value.details === null || Array.isArray(value.details))
        return content;
    const source = value.details;
    const details = {};
    if (Object.hasOwn(source, "diff") && typeof source.diff === "string")
        details.diff = source.diff;
    if (Object.hasOwn(source, "patch") && typeof source.patch === "string")
        details.patch = source.patch;
    if (Object.hasOwn(source, "firstChangedLine") && typeof source.firstChangedLine === "number"
        && Number.isSafeInteger(source.firstChangedLine) && source.firstChangedLine > 0)
        details.firstChangedLine = source.firstChangedLine;
    return Object.keys(details).length ? { content, details } : content;
}
//# sourceMappingURL=tool_detail_result.js.map