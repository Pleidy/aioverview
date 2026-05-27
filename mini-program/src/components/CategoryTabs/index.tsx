import { View, Text, ScrollView } from "@tarojs/components";
import "./index.scss";

const CATEGORIES = [
  { slug: "all", label: "All" },
  { slug: "text", label: "Text" },
  { slug: "image", label: "Image" },
  { slug: "video", label: "Video" },
  { slug: "audio", label: "Audio" },
  { slug: "code", label: "Code" },
  { slug: "multimodal", label: "Multimodal" },
];

interface CategoryTabsProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CategoryTabs({ value, onChange }: CategoryTabsProps) {
  return (
    <ScrollView className="category-tabs" scrollX enableFlex>
      {CATEGORIES.map((cat) => (
        <View
          key={cat.slug}
          className={`category-tabs__item ${value === cat.slug ? "category-tabs__item--active" : ""}`}
          onClick={() => onChange(cat.slug)}
        >
          <Text>{cat.label}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
