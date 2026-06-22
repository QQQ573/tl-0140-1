import type { CellData, CellPosition, RiskEdge, RegionStats, SelectionRect } from "../types/canvas";

const PROGRESS_DIFF_THRESHOLD = 0.3;
const HIGH_PROGRESS_THRESHOLD = 0.7;
const LOW_PROGRESS_THRESHOLD = 0.3;

export function buildCellMatrix(
  cells: CellData[],
  rows: number,
  cols: number
): CellData[][] {
  const matrix: (CellData | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  );
  for (const cell of cells) {
    if (cell.row < rows && cell.col < cols) {
      matrix[cell.row][cell.col] = cell;
    }
  }
  return matrix as CellData[][];
}

export function detectRiskEdges(
  matrix: CellData[][],
  threshold: number = PROGRESS_DIFF_THRESHOLD
): RiskEdge[] {
  const edges: RiskEdge[] = [];
  const rows = matrix.length;
  const cols = matrix[0]?.length || 0;

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const current = matrix[i][j];
      if (!current) continue;

      if (j < cols - 1) {
        const right = matrix[i][j + 1];
        if (right) {
          const diff = Math.abs(current.progress - right.progress);
          if (diff > threshold) {
            edges.push({
              cell1: { row: i, col: j },
              cell2: { row: i, col: j + 1 },
              progressDiff: diff,
            });
          }
        }
      }

      if (i < rows - 1) {
        const bottom = matrix[i + 1][j];
        if (bottom) {
          const diff = Math.abs(current.progress - bottom.progress);
          if (diff > threshold) {
            edges.push({
              cell1: { row: i, col: j },
              cell2: { row: i + 1, col: j },
              progressDiff: diff,
            });
          }
        }
      }
    }
  }

  return edges;
}

export function detectIslands(
  matrix: CellData[][],
  highThreshold: number = HIGH_PROGRESS_THRESHOLD,
  lowThreshold: number = LOW_PROGRESS_THRESHOLD
): CellPosition[] {
  const islands: CellPosition[] = [];
  const rows = matrix.length;
  const cols = matrix[0]?.length || 0;

  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const current = matrix[i][j];
      if (!current || current.progress < highThreshold) continue;

      let lowNeighbors = 0;
      let totalNeighbors = 0;

      for (const [dr, dc] of directions) {
        const nr = i + dr;
        const nc = j + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          const neighbor = matrix[nr][nc];
          if (neighbor) {
            totalNeighbors++;
            if (neighbor.progress <= lowThreshold) {
              lowNeighbors++;
            }
          }
        }
      }

      if (totalNeighbors > 0 && lowNeighbors / totalNeighbors > 0.5) {
        islands.push({ row: i, col: j });
      }
    }
  }

  return islands;
}

export function calculateRegionStats(
  matrix: CellData[][],
  selection: SelectionRect
): RegionStats {
  const { startRow, startCol, endRow, endCol } = normalizeRect(selection);

  let totalProgress = 0;
  let count = 0;
  let maxProgress = 0;
  let minProgress = 1;
  const regionCells: CellData[] = [];

  for (let i = startRow; i <= endRow; i++) {
    for (let j = startCol; j <= endCol; j++) {
      const cell = matrix[i]?.[j];
      if (cell) {
        regionCells.push(cell);
        totalProgress += cell.progress;
        count++;
        if (cell.progress > maxProgress) maxProgress = cell.progress;
        if (cell.progress < minProgress) minProgress = cell.progress;
      }
    }
  }

  const subMatrix = matrix
    .slice(startRow, endRow + 1)
    .map((row) => row.slice(startCol, endCol + 1));

  const edges = detectRiskEdges(subMatrix);
  const islands = detectIslands(subMatrix).map((p) => ({
    row: p.row + startRow,
    col: p.col + startCol,
  }));

  return {
    cellCount: count,
    avgProgress: count > 0 ? totalProgress / count : 0,
    maxProgress,
    minProgress,
    deviationCount: edges.length,
    islandCells: islands,
  };
}

export function normalizeRect(rect: SelectionRect): SelectionRect {
  return {
    startRow: Math.min(rect.startRow, rect.endRow),
    startCol: Math.min(rect.startCol, rect.endCol),
    endRow: Math.max(rect.startRow, rect.endRow),
    endCol: Math.max(rect.startCol, rect.endCol),
  };
}

export function isCellInSelection(
  row: number,
  col: number,
  selection: SelectionRect
): boolean {
  const norm = normalizeRect(selection);
  return (
    row >= norm.startRow &&
    row <= norm.endRow &&
    col >= norm.startCol &&
    col <= norm.endCol
  );
}
