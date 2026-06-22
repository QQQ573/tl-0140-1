export const canvasDataSchema = {
  type: "object",
  required: ["canvas", "legend", "cells", "drillOrder"],
  properties: {
    canvas: {
      type: "object",
      required: ["rows", "cols", "categories"],
      properties: {
        rows: { type: "number", minimum: 1 },
        cols: { type: "number", minimum: 1 },
        categories: {
          type: "array",
          items: {
            type: "object",
            required: ["id", "name", "rowRange"],
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              rowRange: {
                type: "array",
                items: { type: "number" },
                minItems: 2,
                maxItems: 2,
              },
            },
          },
        },
      },
    },
    legend: {
      type: "object",
      additionalProperties: {
        type: "object",
        required: ["drillCode", "color", "name"],
        properties: {
          drillCode: { type: "string" },
          color: { type: "string", pattern: "^#[0-9A-Fa-f]{6}$" },
          name: { type: "string" },
        },
      },
    },
    cells: {
      type: "array",
      items: {
        type: "object",
        required: ["row", "col", "symbol", "progress", "totalDrills"],
        properties: {
          row: { type: "number", minimum: 0 },
          col: { type: "number", minimum: 0 },
          symbol: { type: "string" },
          progress: { type: "number", minimum: 0, maximum: 1 },
          totalDrills: { type: "number", minimum: 0 },
        },
      },
    },
    drillOrder: {
      type: "array",
      items: { type: "string" },
    },
  },
};

export function validateCanvasData(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;

  const d = data as Record<string, unknown>;
  if (!d.canvas || !d.legend || !d.cells || !d.drillOrder) return false;

  const canvas = d.canvas as Record<string, unknown>;
  if (typeof canvas.rows !== "number" || typeof canvas.cols !== "number")
    return false;
  if (!Array.isArray(canvas.categories)) return false;

  if (typeof d.legend !== "object") return false;
  if (!Array.isArray(d.cells)) return false;
  if (!Array.isArray(d.drillOrder)) return false;

  return true;
}
