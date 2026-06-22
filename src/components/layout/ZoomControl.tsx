import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useUIStore } from "../../store/uiStore";

export function ZoomControl() {
  const { zoom, setZoom } = useUIStore();

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="flex items-center gap-2 bg-slate-800 rounded-lg border border-slate-700 p-1">
      <button
        className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        onClick={() => setZoom(zoom - 0.1)}
        disabled={zoom <= 0.5}
        title="缩小"
      >
        <ZoomOut size={16} />
      </button>

      <div className="flex items-center justify-center min-w-[48px] text-sm font-mono text-slate-300">
        {zoomPercent}%
      </div>

      <button
        className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        onClick={() => setZoom(zoom + 0.1)}
        disabled={zoom >= 2}
        title="放大"
      >
        <ZoomIn size={16} />
      </button>

      <div className="w-px h-4 bg-slate-700 mx-0.5" />

      <button
        className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
        onClick={() => setZoom(1)}
        title="重置缩放"
      >
        <Maximize2 size={16} />
      </button>
    </div>
  );
}
