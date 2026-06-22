import { memo } from "react";
import type { CellData, SymbolLegend } from "../../types/canvas";

interface GridCellProps {
  cell: CellData;
  legend: SymbolLegend;
  cellSize: number;
  isHovered: boolean;
  isSelected: boolean;
  isInSelection: boolean;
  isIsland: boolean;
  isPulsing: boolean;
  row: number;
  col: number;
  top?: number;
  left?: number;
  style?: React.CSSProperties;
  onClick: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
  onMouseLeave: () => void;
}

export const GridCell = memo(function GridCell({
  cell,
  legend,
  cellSize,
  isHovered,
  isSelected,
  isInSelection,
  isIsland,
  isPulsing,
  row,
  col,
  top,
  left,
  style,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: GridCellProps) {
  const progressColor = legend.color;
  const progressPercent = Math.round(cell.progress * 100);

  const computedTop = top !== undefined ? top : row * cellSize;
  const computedLeft = left !== undefined ? left : col * cellSize;

  return (
    <div
      className={`
        absolute cursor-pointer select-none
        border border-slate-700/50
        flex flex-col items-center justify-center
        transition-all duration-75
        ${isHovered ? "z-10 border-cyan-400" : ""}
        ${isSelected ? "z-20 border-2 border-cyan-300" : ""}
        ${isInSelection ? "bg-cyan-500/20" : ""}
        ${isIsland ? "border-amber-400 animate-island-pulse" : ""}
        ${isPulsing ? "animate-pulse-glow" : ""}
      `}
      style={{
        width: cellSize,
        height: cellSize,
        top: computedTop,
        left: computedLeft,
        willChange: "top, left",
        ...style,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(row, col);
      }}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseLeave={onMouseLeave}
      title={`${cell.symbol} - ${legend.name} - ${progressPercent}%`}
    >
      <div
        className="absolute bottom-0 left-0 h-1.5"
        style={{
          width: `${cell.progress * 100}%`,
          background: `linear-gradient(90deg, ${progressColor}aa, ${progressColor})`,
        }}
      />

      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `linear-gradient(135deg, ${progressColor}33 0%, transparent 50%)`,
        }}
      />

      <span
        className="font-mono text-xs font-bold text-slate-100 z-10"
        style={{ fontSize: Math.max(8, cellSize * 0.28) }}
      >
        {cell.symbol}
      </span>
      <span
        className="font-mono text-[10px] text-slate-400 z-10"
        style={{ fontSize: Math.max(6, cellSize * 0.18) }}
      >
        {progressPercent}%
      </span>

      {isIsland && (
        <div className="absolute top-0 right-0 w-2 h-2 bg-amber-400 rounded-bl-sm" />
      )}
    </div>
  );
});
