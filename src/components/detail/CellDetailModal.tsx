import { X } from "lucide-react";
import { useCanvasStore } from "../../store/canvasStore";
import { useUIStore } from "../../store/uiStore";
import { getDrillCompleted, getDrillRemaining } from "../../utils/mockData";

export function CellDetailModal() {
  const { selectedCell, setSelectedCell } = useUIStore();
  const { getCell, legend } = useCanvasStore();

  if (!selectedCell) return null;

  const cell = getCell(selectedCell.row, selectedCell.col);
  if (!cell) return null;

  const symbolLegend = legend[cell.symbol];
  const completed = getDrillCompleted(cell);
  const remaining = getDrillRemaining(cell);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={() => setSelectedCell(null)}
    >
      <div
        className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 p-6 w-80 max-w-[90vw]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-100">符号详情</h3>
          <button
            className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded hover:bg-slate-700"
            onClick={() => setSelectedCell(null)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-20 h-20 rounded-full shadow-lg flex items-center justify-center border-4 border-slate-600"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${symbolLegend.color}ee, ${symbolLegend.color}aa 60%, ${symbolLegend.color}77)`,
              boxShadow: `0 0 20px ${symbolLegend.color}40, inset 0 -4px 8px rgba(0,0,0,0.3)`,
            }}
          >
            <span className="text-white font-bold text-lg drop-shadow-lg">
              {cell.symbol}
            </span>
          </div>
          <div>
            <div className="text-slate-300 font-semibold text-sm">
              {symbolLegend.name}
            </div>
            <div className="text-slate-500 text-xs font-mono mt-1">
              {symbolLegend.drillCode}
            </div>
            <div
              className="text-xs mt-2 px-2 py-1 rounded inline-block font-mono"
              style={{ backgroundColor: symbolLegend.color + "30", color: symbolLegend.color }}
            >
              {Math.round(cell.progress * 100)}% 完成
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-slate-900/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-slate-200 font-mono">
              {cell.totalDrills}
            </div>
            <div className="text-xs text-slate-500 mt-1">总粒数</div>
          </div>
          <div className="bg-emerald-900/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-emerald-400 font-mono">
              {completed}
            </div>
            <div className="text-xs text-emerald-500/70 mt-1">已贴</div>
          </div>
          <div className="bg-amber-900/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-amber-400 font-mono">
              {remaining}
            </div>
            <div className="text-xs text-amber-500/70 mt-1">剩余</div>
          </div>
        </div>

        <div className="text-xs text-slate-500 text-center">
          位置：第 {cell.row + 1} 行 / 第 {cell.col + 1} 列
        </div>
      </div>
    </div>
  );
}
