import { useState, useCallback } from "react";
import { Search, X } from "lucide-react";
import { useCanvasStore } from "../../store/canvasStore";
import { useUIStore } from "../../store/uiStore";
import type { CellPosition } from "../../types/canvas";

export function SearchBar() {
  const { cellMatrix, legend } = useCanvasStore();
  const {
    searchQuery,
    setSearchQuery,
    setSearchResult,
    setIsPulsing,
  } = useUIStore();
  const [localQuery, setLocalQuery] = useState("");

  const handleSearch = useCallback(
    (query: string) => {
      setLocalQuery(query);
      setSearchQuery(query);

      if (!query.trim() || !cellMatrix) {
        setSearchResult(null);
        return;
      }

      const q = query.trim().toUpperCase();

      for (let row = 0; row < cellMatrix.length; row++) {
        for (let col = 0; col < (cellMatrix[0]?.length || 0); col++) {
          const cell = cellMatrix[row][col];
          if (!cell) continue;

          if (cell.symbol.toUpperCase().includes(q)) {
            const result: CellPosition = { row, col };
            setSearchResult(result);
            triggerPulse();
            return;
          }

          const symLegend = legend[cell.symbol];
          if (symLegend?.drillCode.toUpperCase().includes(q)) {
            const result: CellPosition = { row, col };
            setSearchResult(result);
            triggerPulse();
            return;
          }
        }
      }

      setSearchResult(null);
    },
    [cellMatrix, legend, setSearchQuery, setSearchResult]
  );

  const triggerPulse = useCallback(() => {
    setIsPulsing(true);
    setTimeout(() => {
      setIsPulsing(false);
    }, 900);
  }, [setIsPulsing]);

  const handleClear = useCallback(() => {
    setLocalQuery("");
    setSearchQuery("");
    setSearchResult(null);
  }, [setSearchQuery, setSearchResult]);

  return (
    <div className="relative flex items-center">
      <Search
        size={16}
        className="absolute left-3 text-slate-500 pointer-events-none"
      />
      <input
        type="text"
        value={localQuery}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="搜索符号或色号..."
        className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-9 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 w-56 transition-all"
      />
      {localQuery && (
        <button
          onClick={handleClear}
          className="absolute right-2 p-1 text-slate-500 hover:text-slate-300 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
