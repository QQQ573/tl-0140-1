export interface SymbolLegend {
  drillCode: string;
  color: string;
  name: string;
}

export interface CellData {
  row: number;
  col: number;
  symbol: string;
  progress: number;
  totalDrills: number;
}

export interface Category {
  id: string;
  name: string;
  rowRange: [number, number];
}

export interface CanvasConfig {
  rows: number;
  cols: number;
  categories: Category[];
}

export interface CanvasData {
  canvas: CanvasConfig;
  legend: Record<string, SymbolLegend>;
  cells: CellData[];
  drillOrder: string[];
}

export interface CellPosition {
  row: number;
  col: number;
}

export interface SelectionRect {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface RegionStats {
  cellCount: number;
  avgProgress: number;
  maxProgress: number;
  minProgress: number;
  deviationCount: number;
  islandCells: CellPosition[];
}

export interface RiskEdge {
  cell1: CellPosition;
  cell2: CellPosition;
  progressDiff: number;
}
