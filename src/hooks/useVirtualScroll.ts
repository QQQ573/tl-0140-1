import { useState, useCallback, useRef, useEffect } from "react";

interface UseVirtualScrollOptions {
  totalRows: number;
  totalCols: number;
  cellWidth: number;
  cellHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  overscanRows?: number;
  overscanCols?: number;
}

interface VirtualScrollResult {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  offsetX: number;
  offsetY: number;
  totalWidth: number;
  totalHeight: number;
  scrollToCell: (row: number, col: number) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  onScroll: () => void;
}

export function useVirtualScroll(
  options: UseVirtualScrollOptions
): VirtualScrollResult {
  const {
    totalRows,
    totalCols,
    cellWidth,
    cellHeight,
    viewportWidth,
    viewportHeight,
    overscanRows = 2,
    overscanCols = 3,
  } = options;

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const totalWidth = totalCols * cellWidth;
  const totalHeight = totalRows * cellHeight;

  const visibleStartRow = Math.floor(scrollTop / cellHeight);
  const visibleEndRow = Math.ceil((scrollTop + viewportHeight) / cellHeight);
  const visibleStartCol = Math.floor(scrollLeft / cellWidth);
  const visibleEndCol = Math.ceil((scrollLeft + viewportWidth) / cellWidth);

  const startRow = Math.max(0, visibleStartRow - overscanRows);
  const endRow = Math.min(totalRows - 1, visibleEndRow + overscanRows);
  const startCol = Math.max(0, visibleStartCol - overscanCols);
  const endCol = Math.min(totalCols - 1, visibleEndCol + overscanCols);

  const offsetX = startCol * cellWidth;
  const offsetY = startRow * cellHeight;

  const onScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
      setScrollLeft(containerRef.current.scrollLeft);
    }
  }, []);

  const scrollToCell = useCallback(
    (row: number, col: number) => {
      if (containerRef.current) {
        const targetTop = row * cellHeight - viewportHeight / 2 + cellHeight / 2;
        const targetLeft = col * cellWidth - viewportWidth / 2 + cellWidth / 2;
        containerRef.current.scrollTo({
          top: Math.max(0, targetTop),
          left: Math.max(0, targetLeft),
          behavior: "smooth",
        });
      }
    },
    [cellWidth, cellHeight, viewportWidth, viewportHeight]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      setScrollTop(container.scrollTop);
      setScrollLeft(container.scrollLeft);
    }
  }, [viewportWidth, viewportHeight]);

  return {
    startRow,
    endRow,
    startCol,
    endCol,
    offsetX,
    offsetY,
    totalWidth,
    totalHeight,
    scrollToCell,
    containerRef,
    onScroll,
  };
}
