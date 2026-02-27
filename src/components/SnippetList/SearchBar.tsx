// 検索バーコンポーネント
import { Search, ArrowUpDown } from "lucide-react";
import type { SortOrder } from "../../types/snippet";
import { theme } from "../../styles/theme";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  sortOrder: SortOrder;
  onToggleSort: () => void;
}

const sortLabel: Record<SortOrder, string> = {
  none: "—",
  asc: "A→Z",
  desc: "Z→A",
};

export function SearchBar({ query, onQueryChange, sortOrder, onToggleSort }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderBottom: `1px solid ${theme.border.default}`,
      }}
    >
      <Search size={14} color={theme.text.muted} />
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search..."
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          backgroundColor: "transparent",
          color: theme.text.primary,
          fontSize: 13,
          fontFamily: theme.font.mono,
        }}
      />
      <button
        onClick={onToggleSort}
        title={`Sort: ${sortLabel[sortOrder]}`}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "2px 8px",
          border: `1px solid ${sortOrder !== "none" ? theme.accent.blue : theme.border.default}`,
          borderRadius: 3,
          backgroundColor: "transparent",
          color: sortOrder !== "none" ? theme.accent.blue : theme.text.muted,
          fontSize: 11,
          fontFamily: theme.font.mono,
          cursor: "pointer",
        }}
      >
        <ArrowUpDown size={12} />
        {sortLabel[sortOrder]}
      </button>
    </div>
  );
}
