// 検索・ソート・カテゴリフィルタの状態管理
import { useState, useMemo, useCallback } from "react";
import type { Snippet, SortOrder } from "../types/snippet";
import { getCategory } from "../lib/category";

interface UseFilterReturn {
  query: string;
  setQuery: (q: string) => void;
  sortOrder: SortOrder;
  toggleSort: () => void;
  selectedCategory: string | null;
  setSelectedCategory: (label: string | null) => void;
  filtered: Snippet[];
  filteredIndices: number[];
}

export function useFilter(snippets: Snippet[]): UseFilterReturn {
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("none");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const toggleSort = useCallback(() => {
    setSortOrder((prev) => {
      if (prev === "none") return "asc";
      if (prev === "asc") return "desc";
      return "none";
    });
  }, []);

  const { filtered, filteredIndices } = useMemo(() => {
    const lowerQuery = query.toLowerCase();

    // インデックス付きのフィルタ結果
    const indexed: { snippet: Snippet; index: number }[] = [];

    for (let i = 0; i < snippets.length; i++) {
      const s = snippets[i]!;

      // カテゴリフィルタ
      if (selectedCategory !== null) {
        const cat = getCategory(s.trigger);
        if (cat.label !== selectedCategory) continue;
      }

      // 検索フィルタ（trigger + replace の部分一致）
      if (lowerQuery) {
        const inTrigger = s.trigger.toLowerCase().includes(lowerQuery);
        const inReplace = s.replace.toLowerCase().includes(lowerQuery);
        if (!inTrigger && !inReplace) continue;
      }

      indexed.push({ snippet: s, index: i });
    }

    // ソート
    if (sortOrder !== "none") {
      indexed.sort((a, b) => {
        const cmp = a.snippet.trigger.localeCompare(b.snippet.trigger);
        return sortOrder === "asc" ? cmp : -cmp;
      });
    }

    return {
      filtered: indexed.map((item) => item.snippet),
      filteredIndices: indexed.map((item) => item.index),
    };
  }, [snippets, query, sortOrder, selectedCategory]);

  return {
    query,
    setQuery,
    sortOrder,
    toggleSort,
    selectedCategory,
    setSelectedCategory,
    filtered,
    filteredIndices,
  };
}
