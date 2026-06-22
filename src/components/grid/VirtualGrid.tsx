import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { GridCell } from "./GridCell";
import { CollapsedCategoryRow } from "./CollapsedCategoryRow";
import { useCanvasStore } from "../../store/canvasStore";
import { useUIStore } from "../../store/uiStore";
import { detectIslands, isCellInSelection } from "../../utils/detection";
import type { CellPosition } from "../../types/canvas";
import { ChevronDown } from "lucide-react";

interface VirtualGridProps {
  cellSize?: number;
  viewportWidth: number;
  viewportHeight: number;
  scrollContainerRef?: React.MutableRefObject<HTMLDivElement | null>;
}

interface RowInfo {
  type: "cell" | "collapsed";
  originalRow?: number;
  categoryId?: string;
  categoryName?: string;
  top: number;
  height: number;
}

export function VirtualGrid({
  cellSize = 32,
  viewportWidth,
  viewportHeight,
  scrollContainerRef: externalRef,
}: VirtualGridProps) {
  const { cellMatrix, legend, canvasData, collapsedCategories, toggleCategory } =
    useCanvasStore();
  const {
    zoom,
    hoveredCell,
    selection,
    selectedCell,
    searchResult,
    isPulsing,
    setHoveredCell,
    setSelectedCell,
    setSelection,
    setIsSelecting,
    setScrollPosition,
  } = useUIStore();

  const internalRef = useRef<HTMLDivElement>(null);
  const containerRef = externalRef || internalRef;
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ row: number; col: number } | null>(null);

  const actualCellSize = cellSize * zoom;
  const collapsedRowHeight = actualCellSize * 1.5;

  const rowInfo = useMemo((): RowInfo[] => {
    if (!canvasData) return [];
    const rows: RowInfo[] = [];
    let currentTop = 0;

    for (const cat of canvasData.canvas.categories) {
      const [startRow, endRow] = cat.rowRange;
      if (collapsedCategories.has(cat.id)) {
        rows.push({
          type: "collapsed",
          categoryId: cat.id,
          categoryName: cat.name,
          top: currentTop,
          height: collapsedRowHeight,
        });
        currentTop += collapsedRowHeight;
      } else {
        for (let r = startRow; r < endRow; r++) {
          rows.push({
            type: "cell",
            originalRow: r,
            top: currentTop,
            height: actualCellSize,
          });
          currentTop += actualCellSize;
        }
      }
    }

    return rows;
  }, [canvasData, collapsedCategories, actualCellSize, collapsedRowHeight]);

  const totalHeight = useMemo(() => {
    if (!rowInfo.length) return 0;
    const lastRow = rowInfo[rowInfo.length - 1];
    return lastRow.top + lastRow.height;
  }, [rowInfo]);

  const totalWidth = cellMatrix
    ? (cellMatrix[0]?.length || 0) * actualCellSize
    : 0;

  const visibleRowRange = useMemo(() => {
    if (!rowInfo.length) return { start: 0, end: 0 };
    const viewTop = scrollTop;
    const viewBottom = scrollTop + viewportHeight;

    let startIdx = 0;
    let endIdx = rowInfo.length - 1;

    for (let i = 0; i < rowInfo.length; i++) {
      if (rowInfo[i].top + rowInfo[i].height > viewTop) {
        startIdx = Math.max(0, i - 2);
        break;
      }
    }

    for (let i = startIdx; i < rowInfo.length; i++) {
      if (rowInfo[i].top > viewBottom) {
        endIdx = Math.min(rowInfo.length - 1, i + 2);
        break;
      }
    }

    return { start: startIdx, end: endIdx };
  }, [rowInfo, scrollTop, viewportHeight]);

  const visibleCols = Math.ceil(viewportWidth / actualCellSize) + 6;
  const startCol = Math.max(0, Math.floor(scrollLeft / actualCellSize) - 3);
  const endCol = cellMatrix?.[0]
    ? Math.min(cellMatrix[0].length - 1, startCol + visibleCols)
    : startCol;

  const islandSet = useMemo(() => {
    if (!cellMatrix) return new Set<string>();
    const islands = detectIslands(cellMatrix);
    return new Set(islands.map((i) => `${i.row}-${i.col}`));
  }, [cellMatrix]);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
      setScrollLeft(containerRef.current.scrollLeft);
      setScrollPosition({
        x: containerRef.current.scrollLeft,
        y: containerRef.current.scrollTop,
      });
    }
  }, [setScrollPosition]);

  const getCellFromEvent = useCallback(
    (e: React.MouseEvent): CellPosition | null => {
      if (!containerRef.current || !cellMatrix || !rowInfo.length) return null;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left + scrollLeft;
      const y = e.clientY - rect.top + scrollTop;
      const col = Math.floor(x / actualCellSize);

      let originalRow = -1;
      for (const row of rowInfo) {
        if (y >= row.top && y < row.top + row.height) {
          if (row.type === "cell" && row.originalRow !== undefined) {
            originalRow = row.originalRow;
          }
          break;
        }
      }

      if (
        originalRow >= 0 &&
        col >= 0 &&
        col < (cellMatrix[0]?.length || 0)
      ) {
        return { row: originalRow, col };
      }
      return null;
    },
    [actualCellSize, scrollLeft, scrollTop, cellMatrix, rowInfo]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      const pos = getCellFromEvent(e);
      if (!pos) return;

      setIsDragging(true);
      dragStart.current = pos;
      setIsSelecting(true);
      setSelection({
        startRow: pos.row,
        startCol: pos.col,
        endRow: pos.row,
        endCol: pos.col,
      });
    },
    [getCellFromEvent, setSelection, setIsSelecting]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const pos = getCellFromEvent(e);
      if (pos) {
        setHoveredCell(pos);
      } else {
        setHoveredCell(null);
      }

      if (isDragging && dragStart.current && pos) {
        setSelection({
          startRow: dragStart.current.row,
          startCol: dragStart.current.col,
          endRow: pos.row,
          endCol: pos.col,
        });
      }
    },
    [getCellFromEvent, isDragging, setHoveredCell, setSelection]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsSelecting(false);
    dragStart.current = null;
  }, [setIsSelecting]);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (isDragging) return;
      setSelectedCell({ row, col });
    },
    [isDragging, setSelectedCell]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
  }, [setHoveredCell]);

  const handleCellMouseEnter = useCallback(
    (row: number, col: number) => {
      setHoveredCell({ row, col });
    },
    [setHoveredCell]
  );

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        setIsSelecting(false);
        dragStart.current = null;
      }
    };
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, [isDragging, setIsSelecting]);

  const getRowTop = (originalRow: number): number => {
    for (const row of rowInfo) {
      if (row.type === "cell" && row.originalRow === originalRow) {
        return row.top;
      }
    }
    return 0;
  };

  useEffect(() => {
    if (searchResult && containerRef.current) {
      const targetTop = getRowTop(searchResult.row) - viewportHeight / 2 + actualCellSize / 2;
      const targetLeft = searchResult.col * actualCellSize - viewportWidth / 2 + actualCellSize / 2;
      containerRef.current.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }, [searchResult]);

  if (!cellMatrix || !canvasData) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        加载中...
      </div>
    );
  }

  const renderVisibleContent = () => {
    const elements: React.ReactNode[] = [];

    for (let i = visibleRowRange.start; i <= visibleRowRange.end; i++) {
      const row = rowInfo[i];
      if (!row) continue;

      if (row.type === "collapsed" && row.categoryId && row.categoryName) {
        elements.push(
          <CollapsedCategoryRow
            key={`collapsed-${row.categoryId}`}
            categoryId={row.categoryId}
            categoryName={row.categoryName}
            top={row.top}
            height={row.height}
            width={totalWidth}
            onToggle={toggleCategory}
          />
        );
      } else if (row.type === "cell" && row.originalRow !== undefined) {
        const originalRow = row.originalRow;
        for (let col = startCol; col <= endCol; col++) {
          const cell = cellMatrix[originalRow]?.[col];
          if (!cell) continue;

          const cellKey = `${originalRow}-${col}`;
          const isHovered =
            hoveredCell &&
            (hoveredCell.row === originalRow || hoveredCell.col === col);
          const isSelected =
            selectedCell?.row === originalRow && selectedCell?.col === col;
          const inSelection = selection
            ? isCellInSelection(originalRow, col, selection)
            : false;
          const isIsland = islandSet.has(cellKey);
          const pulsing =
            isPulsing &&
            searchResult?.row === originalRow &&
            searchResult?.col === col;

          elements.push(
            <GridCell
              key={cellKey}
              cell={cell}
              legend={legend[cell.symbol]}
              cellSize={actualCellSize}
              isHovered={!!isHovered}
              isSelected={!!isSelected}
              isInSelection={inSelection}
              isIsland={isIsland}
              isPulsing={pulsing}
              row={originalRow}
              col={col}
              onClick={handleCellClick}
              onMouseEnter={handleCellMouseEnter}
              onMouseLeave={handleMouseLeave}
              style={{ top: row.top }}
            />
          );
        }
      }
    }

    return elements;
  };

  return (
    <div
      ref={containerRef as React.RefObject<HTMLDivElement>}
      className="relative overflow-auto bg-slate-900 scrollbar-thin"
      style={{
        width: viewportWidth,
        height: viewportHeight,
      }}
      onScroll={handleScroll}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative"
        style={{
          width: totalWidth,
          height: totalHeight,
        }}
      >
        <div
          className="absolute"
          style={{
            left: startCol * actualCellSize,
            width: (endCol - startCol + 1) * actualCellSize,
            willChange: "transform",
          }}
        >
          {renderVisibleContent()}
        </div>

        {hoveredCell && (
          <>
            <div
              className="absolute pointer-events-none bg-cyan-400/10 z-5"
              style={{
                top: 0,
                left: hoveredCell.col * actualCellSize,
                width: actualCellSize,
                height: totalHeight,
              }}
            />
            <div
              className="absolute pointer-events-none bg-cyan-400/10 z-5"
              style={{
                top: getRowTop(hoveredCell.row),
                left: 0,
                width: totalWidth,
                height: actualCellSize,
              }}
            />
          </>
        )}

        {selection && (
          <div
            className="absolute pointer-events-none border-2 border-cyan-400 bg-cyan-400/10 z-20"
            style={{
              top: getRowTop(Math.min(selection.startRow, selection.endRow)),
              left:
                Math.min(selection.startCol, selection.endCol) *
                actualCellSize,
              width:
                (Math.abs(selection.endCol - selection.startCol) + 1) *
                actualCellSize,
              height:
                Math.abs(
                  getRowTop(selection.endRow) - getRowTop(selection.startRow)
                ) + actualCellSize,
            }}
          />
        )}
      </div>
    </div>
  );
}
