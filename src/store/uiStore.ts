import { create } from "zustand";
import type { SelectionRect, CellPosition } from "../types/canvas";

interface UIState {
  hoveredCell: CellPosition | null;
  selectedCell: CellPosition | null;
  selection: SelectionRect | null;
  isSelecting: boolean;
  zoom: number;
  searchQuery: string;
  searchResult: CellPosition | null;
  isPulsing: boolean;
  scrollPosition: { x: number; y: number };

  setHoveredCell: (cell: CellPosition | null) => void;
  setSelectedCell: (cell: CellPosition | null) => void;
  setSelection: (selection: SelectionRect | null) => void;
  setIsSelecting: (isSelecting: boolean) => void;
  setZoom: (zoom: number) => void;
  setSearchQuery: (query: string) => void;
  setSearchResult: (result: CellPosition | null) => void;
  setIsPulsing: (isPulsing: boolean) => void;
  setScrollPosition: (pos: { x: number; y: number }) => void;
  clearSelection: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  hoveredCell: null,
  selectedCell: null,
  selection: null,
  isSelecting: false,
  zoom: 1,
  searchQuery: "",
  searchResult: null,
  isPulsing: false,
  scrollPosition: { x: 0, y: 0 },

  setHoveredCell: (cell) => set({ hoveredCell: cell }),
  setSelectedCell: (cell) => set({ selectedCell: cell }),
  setSelection: (selection) => set({ selection }),
  setIsSelecting: (isSelecting) => set({ isSelecting }),
  setZoom: (zoom) => set({ zoom: Math.max(0.5, Math.min(2, zoom)) }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSearchResult: (searchResult) => set({ searchResult }),
  setIsPulsing: (isPulsing) => set({ isPulsing }),
  setScrollPosition: (scrollPosition) => set({ scrollPosition }),
  clearSelection: () => set({ selection: null, selectedCell: null }),
}));
