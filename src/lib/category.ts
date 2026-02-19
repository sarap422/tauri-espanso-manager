// カテゴリ判定（トリガーのプレフィックスで自動分類）
import type { Category } from "../types/snippet";

/**
 * カテゴリ定義（最長一致優先でソート済み）
 */
const CATEGORIES: { prefix: string; category: Category }[] = [
  { prefix: "<?wp", category: { label: "WordPress", color: "#21759b", icon: "W" } },
  { prefix: "::", category: { label: "Pseudo", color: "#e06c75", icon: "::" } },
  { prefix: "<?", category: { label: "PHP", color: "#777bb3", icon: "<?" } },
  { prefix: "#@", category: { label: "Markdown", color: "#083fa1", icon: "#@" } },
  { prefix: "#!", category: { label: "Python", color: "#3776ab", icon: "#!" } },
  { prefix: "<", category: { label: "HTML", color: "#e44d26", icon: "<>" } },
  { prefix: ":", category: { label: "CSS Prop", color: "#264de4", icon: ":" } },
  { prefix: ".", category: { label: "CSS Class", color: "#38b2ac", icon: "." } },
  { prefix: "$", category: { label: "JavaScript", color: "#f7df1e", icon: "$" } },
  { prefix: "%", category: { label: "Bash", color: "#4eaa25", icon: "%" } },
  { prefix: "#", category: { label: "Shell", color: "#89e051", icon: "#" } },
  { prefix: "&", category: { label: "Symbol", color: "#ff6b6b", icon: "&" } },
  { prefix: "@", category: { label: "At-rule", color: "#cc6699", icon: "@" } },
];

const GENERAL_CATEGORY: Category = {
  label: "General",
  color: "#6c757d",
  icon: "G",
};

/**
 * トリガー文字列からカテゴリを判定する。
 * 先頭スペースを除去してからプレフィックスマッチングを行う。
 * 最長一致優先（longest-match-first）。
 */
export function getCategory(trigger: string): Category {
  // 先頭の空白を除去してプレフィックスマッチング
  const trimmed = trigger.trimStart();

  for (const { prefix, category } of CATEGORIES) {
    if (trimmed.startsWith(prefix)) {
      return category;
    }
  }

  return GENERAL_CATEGORY;
}

/**
 * 全カテゴリのリストを返す（フィルタ用チップ表示向け）。
 */
export function getAllCategories(): Category[] {
  const unique = CATEGORIES.map((c) => c.category);
  unique.push(GENERAL_CATEGORY);
  return unique;
}
