import { AlertTriangle, Grid3x3, BarChart3, MapPin } from "lucide-react";
import { useCanvasStore } from "../../store/canvasStore";
import { useUIStore } from "../../store/uiStore";
import { calculateRegionStats, normalizeRect } from "../../utils/detection";
import { useMemo } from "react";

export function StatusBar() {
  const { cellMatrix, canvasData } = useCanvasStore();
  const { selection, hoveredCell } = useUIStore();

  const regionStats = useMemo(() => {
    if (!selection || !cellMatrix) return null;
    return calculateRegionStats(cellMatrix, selection);
  }, [selection, cellMatrix]);

  const totalCells = canvasData ? canvasData.canvas.rows * canvasData.canvas.cols : 0;

  if (!canvasData || !cellMatrix) {
    return (
      <div className="flex items-center px-4 py-2 bg-slate-800/80 border-t border-slate-700 text-xs text-slate-500">
        加载中...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-t border-slate-700 text-xs text-slate-400 backdrop-blur-sm">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1.5">
          <Grid3x3 size={14} />
          <span>
            {canvasData.canvas.rows} × {canvasData.canvas.cols} 格
          </span>
          <span className="text-slate-600 ml-1">
            ({totalCells.toLocaleString()} 总格子)
          </span>
        </div>

        {hoveredCell && (
          <div className="flex items-center gap-1.5 text-cyan-400">
            <MapPin size={14} />
            <span>
              第 {hoveredCell.row + 1} 行 / 第 {hoveredCell.col + 1} 列
            </span>
          </div>
        )}
      </div>

      {selection && regionStats && (
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5">
            <BarChart3 size={14} className="text-emerald-400" />
            <span className="text-slate-300">区域平均:</span>
            <span className="font-mono text-emerald-400 font-medium">
              {Math.round(regionStats.avgProgress * 100)}%
            </span>
          </div>

          <div className="text-slate-600">|</div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">选中</span>
            <span className="font-mono text-slate-300">
              {regionStats.cellCount} 格
            </span>
          </div>

          {regionStats.deviationCount > 0 && (
            <>
              <div className="text-slate-600">|</div>
              <div className="flex items-center gap-1.5 text-amber-400">
                <AlertTriangle size={14} />
                <span>{regionStats.deviationCount} 处进度差 {">"} 30%</span>
              </div>
            </>
          )}

          {regionStats.islandCells.length > 0 && (
            <>
              <div className="text-slate-600">|</div>
              <div className="flex items-center gap-1.5 text-amber-500">
                <AlertTriangle size={14} />
                <span>{regionStats.islandCells.length} 个孤岛</span>
              </div>
            </>
          )}
        </div>
      )}

      {!selection && (
        <div className="text-slate-500">
          拖拽鼠标框选区域查看统计 · 单击格子查看详情
        </div>
      )}
    </div>
  );
}
