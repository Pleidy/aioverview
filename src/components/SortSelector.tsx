"use client";

import { SORT_OPTIONS, type SortOption } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SortSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function SortSelector({ value, onChange }: SortSelectorProps) {
  return (
    <div className="flex gap-1" role="radiogroup">
      {SORT_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          role="radio"
          aria-checked={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "px-3 py-1.5 text-sm rounded-md transition-colors",
            value === opt.value
              ? "bg-secondary text-secondary-foreground"
              : "text-muted-foreground hover:bg-muted/80"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
