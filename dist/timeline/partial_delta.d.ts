/** 按字符上限切分流式增量，不拆开 UTF-16 代理对。 */
export declare function partialDeltaChunks(delta: string): string[];
