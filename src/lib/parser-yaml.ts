// Espanso base.yml パーサー
// 外部YAMLライブラリ不使用 — Espanso固有形式に特化
import type { Snippet } from "../types/snippet";

/**
 * Espanso base.yml 形式の YAML 文字列をパースし、Snippet 配列を返す。
 * trigger の先頭スペースを保持する。
 */
export function parseYaml(content: string): Snippet[] {
  if (!content.trim()) return [];

  const lines = content.split("\n");
  const snippets: Snippet[] = [];

  let i = 0;

  // matches: 行を探す
  while (i < lines.length) {
    if (lines[i]!.trimEnd().replace(/\r$/, "") === "matches:") {
      i++;
      break;
    }
    i++;
  }

  // matches: が見つからなかった場合
  if (i >= lines.length) return [];

  // スニペットをパース
  while (i < lines.length) {
    const line = lines[i]!.replace(/\r$/, "");

    // `  - trigger:` 行を探す
    const triggerMatch = line.match(/^\s*-\s+trigger:\s*"(.*)"\s*$/);
    if (!triggerMatch) {
      i++;
      continue;
    }

    const trigger = unescapeYamlString(triggerMatch[1]!);
    i++;

    // 次の replace: 行を探す
    while (i < lines.length) {
      const rLine = lines[i]!.replace(/\r$/, "");
      if (rLine.trim() === "" || rLine.trim().startsWith("#")) {
        i++;
        continue;
      }
      break;
    }

    if (i >= lines.length) break;

    const replaceLine = lines[i]!.replace(/\r$/, "");

    // replace: "..." （ダブルクォート値）
    const quotedMatch = replaceLine.match(/^\s*replace:\s*"(.*)"\s*$/);
    if (quotedMatch) {
      const replace = unescapeYamlString(quotedMatch[1]!);
      snippets.push({ trigger, replace });
      i++;
      continue;
    }

    // replace: | または replace: |-（ブロックスカラー）
    const blockMatch = replaceLine.match(/^\s*replace:\s*\|(-?)\s*$/);
    if (blockMatch) {
      const strip = blockMatch[1] === "-";
      i++;
      const blockLines: string[] = [];
      let indent = -1;

      while (i < lines.length) {
        const bLine = lines[i]!.replace(/\r$/, "");

        // 次の trigger エントリで終了
        if (bLine.match(/^\s*-\s+trigger:/)) break;

        // 完全に空の行（改行のみ）
        if (bLine === "") {
          blockLines.push("");
          i++;
          continue;
        }

        // インデントレベルを検出
        const currentIndent = bLine.match(/^(\s*)/)?.[1]?.length ?? 0;
        if (indent === -1) {
          indent = currentIndent;
        }

        // インデントが基準未満の場合
        if (currentIndent < indent) {
          // ホワイトスペースのみの行はブロック内の空行として扱う
          if (bLine.trim() === "") {
            blockLines.push("");
            i++;
            continue;
          }
          break;
        }

        // 基準インデントを除去
        blockLines.push(bLine.substring(indent));
        i++;
      }

      // 末尾の空行を除去
      while (blockLines.length > 0 && blockLines[blockLines.length - 1] === "") {
        blockLines.pop();
      }

      let replace = blockLines.join("\n");
      if (!strip) {
        replace += "\n"; // | は末尾改行を含む
      }

      snippets.push({ trigger, replace });
      continue;
    }

    // どちらにもマッチしない場合はスキップ
    i++;
  }

  return snippets;
}

/**
 * YAML ダブルクォート文字列のエスケープを復元する。
 */
function unescapeYamlString(s: string): string {
  let result = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] === "\\" && i + 1 < s.length) {
      const next = s[i + 1]!;
      switch (next) {
        case '"':
          result += '"';
          break;
        case "\\":
          result += "\\";
          break;
        case "n":
          result += "\n";
          break;
        case "r":
          result += "\r";
          break;
        case "t":
          result += "\t";
          break;
        default:
          result += "\\" + next;
          break;
      }
      i += 2;
    } else {
      result += s[i]!;
      i++;
    }
  }
  return result;
}
