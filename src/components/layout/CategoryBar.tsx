import { ChevronDown, ChevronUp, Layers, User, Type } from "lucide-react";
import { useCanvasStore } from "../../store/canvasStore";
import { useUIStore } from "../../store/uiStore";
import { useMemo } from "react";

const categoryIcons: Record<string, React.ReactNode> = {
  landscape: <Layers size={16} />,
  portrait: <User size={16} />,
  text: <Type size={16} />,
};

const categoryColors: Record<string, string> = {
  landscape: "from-emerald-500/20 to-emerald-500/5",
  portrait: "from-sky-500/20 to-sky-500/5",
  text: "from-amber-500/20 to-amber-500/5",
};

export function CategoryBar() {
  const { categories, cellMatrix, collapsedCategories, toggleCategory } =
    useCanvasStore();

  const categoryStats = useMemo(() => {
    if (!cellMatrix) return [];

    return categories.map((cat) => {
      const [startRow, endRow] = cat.rowRange;
      let totalCells = 0;
      let totalProgress = 0;

      for (let r = startRow; r < endRow; r++) {
        for (let c = 0; c < (cellMatrix[0]?.length || 0); c++) {
          const cell = cellMatrix[r]?.[c];
          if (cell) {
            totalCells++;
            totalProgress += cell.progress;
          }
        }
      }

      return {
        ...cat,
        avgProgress: totalCells > 0 ? totalProgress / totalCells : 0,
        cellCount: totalCells,
      };
    });
  }, [categories, cellMatrix]);

  return (
    <div className="flex items-center gap-3">
      {categoryStats.map((cat) => {
        const isCollapsed = collapsedCategories.has(cat.id);
        return (
          <button
            key={cat.id}
            onClick={() => toggleCategory(cat.id)}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-lg border
              bg-gradient-to-r ${categoryColors[cat.id] || "from-slate-500/20 to-slate-500/5"}
              border-slate-700 hover:border-slate-600 transition-all
              text-left group
            `}
          >
            <span className="text-slate-400 group-hover:text-slate-300">
              {categoryIcons[cat.id]}
            </span>
            <span className="text-sm font-medium text-slate-200">
              {cat.name}
            </span>
            <span className="text-xs font-mono text-slate-400">
              {Math.round(cat.avgProgress * 100)}%
            </span>
            <div className="w-12 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                style={{ width: `${cat.avgProgress * 100}%` }}
              />
            </div>
            {isCollapsed ? (
              <ChevronUp size={14} className="text-slate-500" />
            ) : (
              <ChevronDown size={14} className="text-slate-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}
