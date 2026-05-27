"use client";

import { useState } from "react";
import { GitCompare } from "lucide-react";

export function AddToCompareButton({ modelId, modelName }: { modelId: string; modelName: string }) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    if (added) return;
    const stored = localStorage.getItem("compare-models");
    let list: { id: string; name: string }[] = [];
    if (stored) {
      try { list = JSON.parse(stored); } catch { localStorage.removeItem("compare-models"); }
    }
    if (!list.some((m) => m.id === modelId) && list.length < 5) {
      list.push({ id: modelId, name: modelName });
      localStorage.setItem("compare-models", JSON.stringify(list));
      setAdded(true);
      window.dispatchEvent(new Event("storage"));
    }
  }

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent ${added ? "text-green-600" : ""}`}
      disabled={added}
    >
      <GitCompare className="h-4 w-4" /> {added ? "已加入对比" : "对比"}
    </button>
  );
}
