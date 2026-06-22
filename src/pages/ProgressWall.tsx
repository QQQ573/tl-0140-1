import { useEffect, useState, useRef } from "react";
import { VirtualGrid } from "../components/grid/VirtualGrid";
import { SearchBar } from "../components/layout/SearchBar";
import { ZoomControl } from "../components/layout/ZoomControl";
import { CategoryBar } from "../components/layout/CategoryBar";
import { StatusBar } from "../components/layout/StatusBar";
import { CellDetailModal } from "../components/detail/CellDetailModal";
import { generateMockCanvasData } from "../utils/mockData";
import { useCanvasStore } from "../store/canvasStore";
import { useUIStore } from "../store/uiStore";
import { Diamond } from "lucide-react";

export function ProgressWall() {
  const { setCanvasData } = useCanvasStore();
  const { searchResult, isPulsing, zoom } = useUIStore();
  const [viewportSize, setViewportSize] = useState({ width: 1200, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const data = generateMockCanvasData(120, 80, 42);
    setCanvasData(data);
  }, [setCanvasData]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setViewportSize({
          width: rect.width,
          height: rect.height,
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (searchResult && scrollContainerRef.current) {
      const cellSize = 32 * zoom;
      const targetTop =
        searchResult.row * cellSize - viewportSize.height / 2 + cellSize / 2;
      const targetLeft =
        searchResult.col * cellSize - viewportSize.width / 2 + cellSize / 2;
      scrollContainerRef.current.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }, [searchResult, viewportSize, zoom]);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 text-slate-100 overflow-hidden">
      <header className="flex items-center justify-between px-5 py-3 bg-slate-800/90 border-b border-slate-700 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center">
            <Diamond size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100">
              钻石画进度墙
            </h1>
            <p className="text-xs text-slate-500">
              Diamond Mosaic Progress Wall
            </p>
          </div>
        </div>

        <CategoryBar />

        <div className="flex items-center gap-3">
          <SearchBar />
          <ZoomControl />
        </div>
      </header>

      <main
        ref={containerRef}
        className="flex-1 relative overflow-hidden"
      >
        {viewportSize.width > 0 && (
          <VirtualGrid
            viewportWidth={viewportSize.width}
            viewportHeight={viewportSize.height}
            scrollContainerRef={scrollContainerRef}
          />
        )}
      </main>

      <StatusBar />
      <CellDetailModal />

      {isPulsing && searchResult && (
        <div className="pointer-events-none" />
      )}
    </div>
  );
}
