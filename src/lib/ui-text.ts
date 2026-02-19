// UI テキスト表示用のユーティリティ

/**
 * replace テキストのプレビュー文字列を生成する。
 * 改行 → ↩、タブ → →、最大120文字に切り詰め。
 */
export function formatPreview(text: string, maxLen = 120): string {
  const replaced = text
    .replace(/\r\n/g, "↩")
    .replace(/\n/g, "↩")
    .replace(/\t/g, "→");
  if (replaced.length > maxLen) {
    return replaced.slice(0, maxLen) + "…";
  }
  return replaced;
}

/**
 * テキストの行数と文字数を返す。
 */
export function countStats(text: string): { lines: number; chars: number } {
  const lines = text.split("\n").length;
  return { lines, chars: text.length };
}
