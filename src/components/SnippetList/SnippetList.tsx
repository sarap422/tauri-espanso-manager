// 左ペイン: スニペット一覧コンポーネント
import { Plus } from "lucide-react";
import type { Snippet, SortOrder } from "../../types/snippet";
import { SearchBar } from "./SearchBar";
import { CategoryChips } from "./CategoryChips";
import { SnippetItem } from "./SnippetItem";
import { theme } from "../../styles/theme";

interface Props {
  snippets: Snippet[];
  filtered: Snippet[];
  filteredIndices: number[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  query: string;
  onQueryChange: (q: string) => void;
  sortOrder: SortOrder;
  onToggleSort: () => void;
  selectedCategory: string | null;
  onSelectCategory: (label: string | null) => void;
  onAdd: () => void;
}

export function SnippetList({
  snippets,
  filtered,
  filteredIndices,
  selectedIndex,
  onSelect,
  query,
  onQueryChange,
  sortOrder,
  onToggleSort,
  selectedCategory,
  onSelectCategory,
  onAdd,
}: Props) {
  return (
    <div
      style={{
        width: theme.layout.listWidth,
        minWidth: theme.layout.listWidth,
        display: "flex",
        flexDirection: "column",
        borderRight: `1px solid ${theme.border.default}`,
        backgroundColor: theme.bg.primary,
        height: "100%",
      }}
    >
      <SearchBar
        query={query}
        onQueryChange={onQueryChange}
        sortOrder={sortOrder}
        onToggleSort={onToggleSort}
      />
      <CategoryChips
        selected={selectedCategory}
        onSelect={onSelectCategory}
      />
      {/* リスト */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filtered.map((snippet, i) => {
          const originalIndex = filteredIndices[i];
          if (originalIndex === undefined) return null;
          return (
            <SnippetItem
              key={originalIndex}
              snippet={snippet}
              selected={originalIndex === selectedIndex}
              onClick={() => onSelect(originalIndex)}
            />
          );
        })}
      </div>
      {/* フッター */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 12px",
          borderTop: `1px solid ${theme.border.default}`,
          fontSize: 11,
          color: theme.text.muted,
        }}
      >
        <span>
          {filtered.length} / {snippets.length}
          {sortOrder !== "none" && ` (${sortOrder === "asc" ? "A→Z" : "Z→A"})`}
        </span>
        <button
          onClick={onAdd}
          title="新規スニペット追加"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 8px",
            border: `1px solid ${theme.border.default}`,
            borderRadius: 3,
            backgroundColor: "transparent",
            color: theme.accent.green,
            fontSize: 11,
            fontFamily: theme.font.mono,
            cursor: "pointer",
          }}
        >
          <Plus size={12} />
          Add
        </button>
      </div>
    </div>
  );
}
