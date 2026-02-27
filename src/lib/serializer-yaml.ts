// Espanso base.yml シリアライザ
import type { Snippet } from "../types/snippet";

const YAML_HEADER =
  "# yaml-language-server: $schema=https://raw.githubusercontent.com/espanso/espanso/dev/schemas/match.schema.json";

/**
 * Snippet 配列を Espanso base.yml 形式の YAML 文字列にシリアライズする。
 */
export function toYaml(snippets: Snippet[]): string {
  let output = YAML_HEADER + "\n\nmatches:\n";

  for (const snippet of snippets) {
    output += "\n";
    output += `  - trigger: "${escapeYamlString(snippet.trigger)}"\n`;

    if (snippet.replace.includes("\n") && !snippet.replace.includes("\r")) {
      // 複数行（\r を含まない）→ ブロックスカラー |
      // 末尾に \n がない場合は |- を使用
      const hasTrailingNewline = snippet.replace.endsWith("\n");
      const indicator = hasTrailingNewline ? "|" : "|-";
      output += `    replace: ${indicator}\n`;

      const content = hasTrailingNewline
        ? snippet.replace.slice(0, -1) // 末尾の \n を除去（| が自動追加するため）
        : snippet.replace;

      const lines = content.split("\n");
      for (const line of lines) {
        output += `      ${line}\n`;
      }
    } else {
      // 単行、または \r\n を含む複数行 → ダブルクォート
      // \r\n はブロックスカラーでは保持できないため、ダブルクォート形式を使用
      output += `    replace: "${escapeYamlString(snippet.replace)}"\n`;
    }
  }

  return output;
}

/**
 * YAML ダブルクォート文字列用のエスケープを適用する。
 */
function escapeYamlString(s: string): string {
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
      case "\n":
        result += "\\n";
        break;
      case "\r":
        result += "\\r";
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
