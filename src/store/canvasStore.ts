import { create } from "zustand";
import type { CanvasData, CellData, Category, SymbolLegend } from "../types/canvas";

interface CanvasState {
  canvasData: CanvasData | null;
  cellMatrix: CellData[][] | null;
  categories: Category[];
  legend: Record<string, SymbolLegend>;
  collapsedCategories: Set<string>;
  setCanvasData: (data: CanvasData) => void;
  toggleCategory: (categoryId: string) => void;
  getCell: (row: number, col: number) => CellData | null;
  getVisibleRowCount: () => number;
  getVisibleRowIndex: (originalRow: number) => number;
  getOriginalRowIndex: (visibleRow: number) => number;
  isCategoryCollapsed: (categoryId: string) => boolean;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  canvasData: null,
  cellMatrix: null,
  categories: [],
  legend: {},
  collapsedCategories: new Set(),

  setCanvasData: (data: CanvasData) => {
    const { rows, cols, categories } = data.canvas;
    const matrix: (CellData | null)[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(null)
    );
    for (const cell of data.cells) {
      if (cell.row < rows && cell.col < cols) {
        matrix[cell.row][cell.col] = cell;
      }
    }

    set({
      canvasData: data,
      cellMatrix: matrix as CellData[][],
      categories,
      legend: data.legend,
    });
  },

  toggleCategory: (categoryId: string) => {
    set((state) => {
      const newCollapsed = new Set(state.collapsedCategories);
      if (newCollapsed.has(categoryId)) {
        newCollapsed.delete(categoryId);
      } else {
        newCollapsed.add(categoryId);
      }
      return { collapsedCategories: newCollapsed };
    });
  },

  getCell: (row: number, col: number): CellData | null => {
    const { cellMatrix } = get();
    if (!cellMatrix) return null;
    return cellMatrix[row]?.[col] ?? null;
  },

  getVisibleRowCount: (): number => {
    const { canvasData, collapsedCategories } = get();
    if (!canvasData) return 0;
    let count = 0;
    for (const cat of canvasData.canvas.categories) {
      if (collapsedCategories.has(cat.id)) {
        count += 1;
      } else {
        count += cat.rowRange[1] - cat.rowRange[0];
      }
    }
    return count;
  },

  getVisibleRowIndex: (originalRow: number): number => {
    const { canvasData, collapsedCategories } = get();
    if (!canvasData) return originalRow;
    let visibleIndex = 0;
    for (const cat of canvasData.canvas.categories) {
      const [start, end] = cat.rowRange;
      if (originalRow < start) break;
      if (originalRow < end) {
        if (collapsedCategories.has(cat.id)) {
          return visibleIndex;
        } else {
          return visibleIndex + (originalRow - start);
        }
      }
      if (collapsedCategories.has(cat.id)) {
        visibleIndex += 1;
      } else {
        visibleIndex += end - start;
      }
    }
    return visibleIndex;
  },

  getOriginalRowIndex: (visibleRow: number): number => {
    const { canvasData, collapsedCategories } = get();
    if (!canvasData) return visibleRow;
    let currentVisible = 0;
    for (const cat of canvasData.canvas.categories) {
      const [start, end] = cat.rowRange;
      const catHeight = collapsedCategories.has(cat.id)
        ? 1
        : end - start;
      if (visibleRow < currentVisible + catHeight) {
        if (collapsedCategories.has(cat.id)) {
          return start;
        } else {
          return start + (visibleRow - currentVisible);
        }
      }
      currentVisible += catHeight;
    }
    return canvasData.canvas.rows - 1;
  },

  isCategoryCollapsed: (categoryId: string): boolean => {
    return get().collapsedCategories.has(categoryId);
  },
}));
