// スニペットリストアイテムコンポーネント
import type { Snippet } from "../../types/snippet";
import { getCategory } from "../../lib/category";
import { formatPreview } from "../../lib/ui-text";
import { theme } from "../../styles/theme";

interface Props {
  snippet: Snippet;
  selected: boolean;
  onClick: () => void;
}

export function SnippetItem({ snippet, selected, onClick }: Props) {
  const category = getCategory(snippet.trigger);

  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "8px 12px",
        borderLeft: `3px solid ${selected ? category.color : "transparent"}`,
        backgroundColor: selected ? theme.bg.selected : "transparent",
        cursor: "pointer",
        borderBottom: `1px solid ${theme.border.default}`,
      }}
      onMouseEnter={(e) => {
        if (!selected) e.currentTarget.style.backgroundColor = theme.bg.hover;
      }}
      onMouseLeave={(e) => {
        if (!selected) e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      {/* カテゴリアイコン */}
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 24,
          minWidth: 24,
          height: 20,
          borderRadius: 3,
          backgroundColor: category.color + "22",
          color: category.color,
          fontSize: 10,
          fontFamily: theme.font.mono,
          flexShrink: 0,
        }}
      >
        {category.icon}
      </span>
      {/* trigger + replace プレビュー */}
      <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
        <div
          style={{
            fontSize: 13,
            color: theme.text.primary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {snippet.trigger}
        </div>
        <div
          style={{
            fontSize: 11,
            color: theme.text.muted,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            marginTop: 2,
          }}
        >
          {formatPreview(snippet.replace)}
        </div>
      </div>
    </div>
  );
}
