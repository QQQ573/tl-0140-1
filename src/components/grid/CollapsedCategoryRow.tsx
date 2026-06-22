import { ChevronDown, Layers } from "lucide-react";

interface CollapsedCategoryRowProps {
  categoryId: string;
  categoryName: string;
  top: number;
  height: number;
  width: number;
  onToggle: (categoryId: string) => void;
}

export function CollapsedCategoryRow({
  categoryId,
  categoryName,
  top,
  height,
  width,
  onToggle,
}: CollapsedCategoryRowProps) {
  return (
    <div
      className="absolute left-0 flex items-center px-4 gap-3 cursor-pointer group"
      style={{
        top,
        height,
        width,
        background:
          "linear-gradient(90deg, rgba(30,41,59,0.95) 0%, rgba(51,65,85,0.9) 50%, rgba(30,41,59,0.95) 100%)",
        borderTop: "1px solid rgba(148, 163, 184, 0.2)",
        borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
      }}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(categoryId);
      }}
    >
      <div className="w-5 h-5 rounded bg-slate-700 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition-colors">
        <ChevronDown size={14} className="rotate-[-90deg]" />
      </div>
      <Layers size={16} className="text-slate-500" />
      <span className="text-sm font-medium text-slate-300">
        {categoryName}
      </span>
      <span className="text-xs text-slate-500">
        （已折叠，点击展开）
      </span>
    </div>
  );
}
