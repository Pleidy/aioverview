"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, GitCompare } from "lucide-react";
import { MAX_COMPARE_MODELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SelectedModel {
  id: string;
  name: string;
}

export function ComparisonBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<SelectedModel[]>([]);

  // Load from URL on mount
  useEffect(() => {
    const ids = searchParams.get("compare")?.split(",").filter(Boolean) ?? [];
    if (ids.length > 0 && selected.length === 0) {
      // We only restore from URL on initial load
      // The actual model names would need an API call; for now use IDs as names
      setSelected(ids.map((id) => ({ id, name: id })));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist to localStorage
  useEffect(() => {
    if (selected.length > 0) {
      localStorage.setItem("compare-models", JSON.stringify(selected));
    }
  }, [selected]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("compare-models");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as SelectedModel[];
        setSelected(parsed);
      } catch {
        localStorage.removeItem("compare-models");
      }
    }
  }, []);

  const addModel = useCallback(
    (model: SelectedModel) => {
      setSelected((prev) => {
        if (prev.some((m) => m.id === model.id)) return prev;
        if (prev.length >= MAX_COMPARE_MODELS) return prev;
        return [...prev, model];
      });
    },
    []
  );

  const removeModel = useCallback((id: string) => {
    setSelected((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setSelected([]);
    localStorage.removeItem("compare-models");
  }, []);

  const goToCompare = useCallback(() => {
    if (selected.length < 2) return;
    const ids = selected.map((m) => m.id).join(",");
    router.push(`/compare?ids=${ids}`);
  }, [selected, router]);

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-transform duration-300",
        selected.length === 0 && "translate-y-full"
      )}
    >
      <div className="container flex items-center gap-3 py-3">
        <div className="flex items-center gap-2">
          <GitCompare className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {selected.length}/{MAX_COMPARE_MODELS}
          </span>
        </div>

        <div className="flex gap-2 flex-1 overflow-x-auto">
          {selected.map((model) => (
            <Badge key={model.id} variant="secondary" className="gap-1 py-1">
              <span className="max-w-[100px] truncate text-xs">{model.name}</span>
              <button
                onClick={() => removeModel(model.id)}
                className="ml-0.5 hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>

        <div className="flex gap-2 shrink-0">
          {selected.length > 0 && (
            <Button onClick={clearAll} variant="ghost" size="sm">
              清空
            </Button>
          )}
          <Button
            onClick={goToCompare}
            disabled={selected.length < 2}
            size="sm"
          >
            对比（{selected.length}）
          </Button>
        </div>
      </div>
    </div>
  );
}
