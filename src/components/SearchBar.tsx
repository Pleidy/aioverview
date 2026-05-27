"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Suggestion {
  id: string;
  name: string;
  platformName?: string;
}

interface SearchSuggestResponse {
  models: Suggestion[];
  platforms: Suggestion[];
}

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const [suggestions, setSuggestions] = useState<{
    models: Suggestion[];
    platforms: Suggestion[];
  }>({ models: [], platforms: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const allItems = [
    ...suggestions.models.map((m) => ({ ...m, type: "model" as const })),
    ...suggestions.platforms.map((p) => ({ ...p, type: "platform" as const })),
  ];

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.trim().length < 1) {
      setSuggestions({ models: [], platforms: [] });
      return;
    }
    try {
      const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q.trim())}`);
      if (!res.ok) return;
      const data: SearchSuggestResponse = await res.json();
      setSuggestions(data);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch {
      // silently fail for suggestions
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(query);
    }, 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, allItems.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && allItems[selectedIndex]) {
          navigateTo(allItems[selectedIndex]!);
        } else if (query.trim()) {
          router.push(`/?search=${encodeURIComponent(query.trim())}`);
          setIsOpen(false);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  }

  function navigateTo(item: { id: string; type: string }) {
    setIsOpen(false);
    setQuery("");
    if (item.type === "model") {
      router.push(`/model/${item.id}`);
    } else {
      router.push(`/platform/${item.id}`);
    }
  }

  function clearSearch() {
    setQuery("");
    setSuggestions({ models: [], platforms: [] });
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        ref={inputRef}
        type="search"
        placeholder="搜索模型和平台..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (allItems.length > 0) setIsOpen(true);
        }}
        className="pl-9 pr-8"
      />
      {query && (
        <button
          onClick={clearSearch}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {isOpen && allItems.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-1 w-full rounded-md border bg-popover shadow-md z-50"
        >
          {suggestions.models.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                模型
              </div>
              {suggestions.models.map((item, i) => {
                const globalIdx = allItems.indexOf({ ...item, type: "model" });
                return (
                  <button
                    key={`m-${item.id}`}
                    onClick={() => navigateTo({ id: item.id, type: "model" })}
                    className={cn(
                      "w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-accent",
                      selectedIndex === globalIdx && "bg-accent"
                    )}
                  >
                    <span className="font-medium">{item.name}</span>
                    {item.platformName && (
                      <span className="text-xs text-muted-foreground">
                        {item.platformName}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {suggestions.platforms.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground border-t">
                平台
              </div>
              {suggestions.platforms.map((item, i) => {
                const globalIdx = allItems.indexOf({ ...item, type: "platform" });
                return (
                  <button
                    key={`p-${item.id}`}
                    onClick={() => navigateTo({ id: item.id, type: "platform" })}
                    className={cn(
                      "w-full px-3 py-2 text-left text-sm hover:bg-accent",
                      selectedIndex === globalIdx && "bg-accent"
                    )}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
