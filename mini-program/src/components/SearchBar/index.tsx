import { View, Input, Text } from "@tarojs/components";
import { useState, useCallback, useRef } from "react";
import { searchSuggest } from "../../services/api";
import "./index.scss";

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export default function SearchBar({ onSearch, placeholder = "Search models..." }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Array<{ id: string; name: string; type: string }>>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleInput = useCallback(
    (e: { detail: { value: string } }) => {
      const value = e.detail.value;
      setQuery(value);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        if (value.trim().length < 1) {
          setSuggestions([]);
          setShowDropdown(false);
          return;
        }
        try {
          const result = await searchSuggest(value.trim());
          const items = [
            ...result.models.map((m) => ({ id: m.id, name: m.name, type: "model" })),
            ...result.platforms.map((p) => ({ id: p.id, name: p.name, type: "platform" })),
          ];
          setSuggestions(items);
          setShowDropdown(items.length > 0);
        } catch {
          setShowDropdown(false);
        }
      }, 300);
    },
    []
  );

  const handleConfirm = useCallback(() => {
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  }, [query, onSearch]);

  return (
    <View className="search-bar">
      <Input
        className="search-bar__input"
        placeholder={placeholder}
        value={query}
        onInput={handleInput}
        onConfirm={handleConfirm}
        confirmType="search"
      />
      {showDropdown && (
        <View className="search-bar__dropdown">
          {suggestions.map((item) => (
            <View
              key={`${item.type}-${item.id}`}
              className="search-bar__item"
              onClick={() => {
                setShowDropdown(false);
              }}
            >
              <Text className="search-bar__item-name">{item.name}</Text>
              <Text className="search-bar__item-type">{item.type}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
