"use client";

import { CATEGORY_LABELS, CATEGORY_SLUGS, type CategorySlug } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CategoryTabsProps {
  value: string;
  onChange: (value: string) => void;
}

export function CategoryTabs({ value, onChange }: CategoryTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1" role="tablist">
      <button
        role="tab"
        aria-selected={value === "all"}
        onClick={() => onChange("all")}
        className={cn(
          "px-3 py-1.5 text-sm rounded-md whitespace-nowrap transition-colors",
          value === "all"
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground hover:bg-muted/80"
        )}
      >
        全部
      </button>
      {CATEGORY_SLUGS.map((slug) => (
        <button
          key={slug}
          role="tab"
          aria-selected={value === slug}
          onClick={() => onChange(slug)}
          className={cn(
            "px-3 py-1.5 text-sm rounded-md whitespace-nowrap transition-colors",
            value === slug
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          )}
        >
          {CATEGORY_LABELS[slug as CategorySlug] ?? slug}
        </button>
      ))}
    </div>
  );
}
