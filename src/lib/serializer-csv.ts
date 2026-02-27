// Espanso CSV シリアライザ（独自タブ区切り形式）
import type { Snippet } from "../types/snippet";

/**
 * Snippet 配列を独自 CSV 形式の文字列にシリアライズする。
 *
 * フォーマット: trigger: \t"VALUE"\treplace:\t"ESCAPED_VALUE"
 */
export function toCsv(snippets: Snippet[]): string {
  return snippets.map(snippetToCsvLine).join("\n");
}

function snippetToCsvLine(snippet: Snippet): string {
  const trigger = escapeCsvValue(snippet.trigger);
  const replace = escapeCsvValue(snippet.replace);
  return `trigger: \t"${trigger}"\treplace:\t"${replace}"`;
}

/**
 * CSV 値のエスケープを適用する。
 *
 * \ → \\, " → \", \t → \t, \r\n → \r\n, \n → \n
 *
 * 順序が重要: バックスラッシュを最初にエスケープし、
 * その後で他の特殊文字をエスケープする。
 */
function escapeCsvValue(s: string): string {
  let result = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    switch (c) {
      case "\\":
        result += "\\\\";
        break;
      case '"':
        result += '\\"';
        break;
      case "\r":
        // \r\n → \\r\\n
        if (i + 1 < s.length && s[i + 1] === "\n") {
          result += "\\r\\n";
          i++; // \n をスキップ
        } else {
          result += "\\r";
        }
        break;
      case "\n":
        result += "\\n";
        break;
      case "\t":
        result += "\\t";
        break;
      default:
        result += c;
        break;
    }
  }
  return result;
}
