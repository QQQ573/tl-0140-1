import type { CanvasData, CellData, SymbolLegend } from "../types/canvas";

const DMC_COLORS: Array<{ code: string; color: string; name: string }> = [
  { code: "DMC-601", color: "#FF6B6B", name: "珊瑚红" },
  { code: "DMC-602", color: "#FF8E8E", name: "浅珊瑚" },
  { code: "DMC-701", color: "#4ECDC4", name: "薄荷绿" },
  { code: "DMC-702", color: "#26A69A", name: "深薄荷" },
  { code: "DMC-801", color: "#45B7D1", name: "天空蓝" },
  { code: "DMC-802", color: "#2196F3", name: "宝蓝" },
  { code: "DMC-901", color: "#96CEB4", name: "鼠尾草绿" },
  { code: "DMC-902", color: "#81C784", name: "浅绿" },
  { code: "DMC-1001", color: "#FFEAA7", name: "柠檬黄" },
  { code: "DMC-1002", color: "#FDCB6E", name: "向日葵" },
  { code: "DMC-1101", color: "#DDA0DD", name: "梅红" },
  { code: "DMC-1102", color: "#BA68C8", name: "紫水晶" },
  { code: "DMC-1201", color: "#F39C12", name: "橙色" },
  { code: "DMC-1202", color: "#E67E22", name: "深橙" },
  { code: "DMC-1301", color: "#95A5A6", name: "灰色" },
  { code: "DMC-1302", color: "#7F8C8D", name: "深灰" },
  { code: "DMC-1401", color: "#E74C3C", name: "中国红" },
  { code: "DMC-1402", color: "#C0392B", name: "暗红" },
  { code: "DMC-1501", color: "#2C3E50", name: "深海蓝" },
  { code: "DMC-1502", color: "#34495E", name: "石板蓝" },
];

const SYMBOL_PREFIXES = ["A", "B", "C", "D", "E", "F", "G", "H"];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateSymbols(count: number): string[] {
  const symbols: string[] = [];
  for (const prefix of SYMBOL_PREFIXES) {
    for (let i = 1; i <= 9; i++) {
      symbols.push(`${prefix}${i}`);
      if (symbols.length >= count) break;
    }
    if (symbols.length >= count) break;
  }
  return symbols;
}

function generateLegend(symbols: string[]): Record<string, SymbolLegend> {
  const legend: Record<string, SymbolLegend> = {};
  symbols.forEach((symbol, index) => {
    const colorInfo = DMC_COLORS[index % DMC_COLORS.length];
    legend[symbol] = {
      drillCode: colorInfo.code,
      color: colorInfo.color,
      name: colorInfo.name,
    };
  });
  return legend;
}

export function generateMockCanvasData(
  rows: number = 120,
  cols: number = 80,
  seed: number = 42
): CanvasData {
  const random = seededRandom(seed);
  const symbolCount = 20;
  const symbols = generateSymbols(symbolCount);
  const legend = generateLegend(symbols);

  const cells: CellData[] = [];

  const categories = [
    { id: "landscape", name: "风景", rowRange: [0, Math.floor(rows / 3)] as [number, number] },
    { id: "portrait", name: "人物", rowRange: [Math.floor(rows / 3), Math.floor((rows * 2) / 3)] as [number, number] },
    { id: "text", name: "文字", rowRange: [Math.floor((rows * 2) / 3), rows] as [number, number] },
  ];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const symbolIndex = Math.floor(random() * symbols.length);
      const symbol = symbols[symbolIndex];

      let baseProgress: number;
      if (row < categories[0].rowRange[1]) {
        baseProgress = 0.2 + random() * 0.3;
      } else if (row < categories[1].rowRange[1]) {
        baseProgress = 0.5 + random() * 0.4;
      } else {
        baseProgress = 0.1 + random() * 0.2;
      }

      if (row > 25 && row < 30 && col > 30 && col < 40) {
        baseProgress = 0.85 + random() * 0.1;
      }

      if (row > 55 && row < 58 && col > 45 && col < 55) {
        baseProgress = 0.9 + random() * 0.08;
      }

      const totalDrills = Math.floor(100 + random() * 400);

      cells.push({
        row,
        col,
        symbol,
        progress: Math.min(1, Math.max(0, baseProgress)),
        totalDrills,
      });
    }
  }

  const drillOrder = [...symbols].sort(() => random() - 0.5);

  return {
    canvas: {
      rows,
      cols,
      categories,
    },
    legend,
    cells,
    drillOrder,
  };
}

export function getDrillRemaining(cell: CellData): number {
  return Math.floor(cell.totalDrills * (1 - cell.progress));
}

export function getDrillCompleted(cell: CellData): number {
  return Math.floor(cell.totalDrills * cell.progress);
}
