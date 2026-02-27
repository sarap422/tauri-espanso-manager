// Espanso CSV パーサー（独自タブ区切り形式）
import type { Snippet } from "../types/snippet";

/**
 * 独自 CSV 形式の文字列をパースし、Snippet 配列を返す。
 *
 * フォーマット: trigger: \t"VALUE"\treplace:\t"ESCAPED_VALUE"
 * エスケープ: \\r\\n → \r\n, \\n → \n, \\t → \t, \\" → ", \\\\ → \
 */
export function parseCsv(content: string): Snippet[] {
  if (!content.trim()) return [];

  const lines = content.split("\n");
  const snippets: Snippet[] = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, "").trim();
    if (!line) continue;

    // タブで分割: ["trigger: ", "\"VALUE\"", "replace:", "\"ESCAPED_VALUE\""]
    const parts = line.split("\t");
    if (parts.length < 4) continue;

    const triggerRaw = parts[1]!;
    const replaceRaw = parts[3]!;

    // ダブルクォートを除去
    const trigger = stripQuotes(triggerRaw);
    const replaceEscaped = stripQuotes(replaceRaw);

    // エスケープシーケンスを復元
    const replace = unescapeCsvValue(replaceEscaped);

    snippets.push({ trigger, replace });
  }

  return snippets;
}

/**
 * 前後のダブルクォートを除去する。
 */
function stripQuotes(s: string): string {
  if (s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * CSV エスケープシーケンスを復元する。
 * \\r\\n → \r\n, \\n → \n, \\t → \t, \\" → ", \\\\ → \
 */
function unescapeCsvValue(s: string): string {
  let result = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] === "\\" && i + 1 < s.length) {
      const next = s[i + 1]!;
      switch (next) {
        case "\\":
          result += "\\";
          i += 2;
          break;
        case '"':
          result += '"';
          i += 2;
          break;
        case "n":
          result += "\n";
          i += 2;
          break;
        case "r":
          // \r\n → \r\n（CRLFとして復元）
          if (i + 3 < s.length && s[i + 2] === "\\" && s[i + 3] === "n") {
            result += "\r\n";
            i += 4;
          } else {
            result += "\r";
            i += 2;
          }
          break;
        case "t":
          result += "\t";
          i += 2;
          break;
        default:
          result += "\\" + next;
          i += 2;
          break;
      }
    } else {
      result += s[i]!;
      i++;
    }
  }
  return result;
}
