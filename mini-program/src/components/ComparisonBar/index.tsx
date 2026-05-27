import { View, Text } from "@tarojs/components";
import "./index.scss";

interface ComparisonBarProps {
  count: number;
  maxCount: number;
  onCompare: () => void;
  onClear: () => void;
}

export default function ComparisonBar({
  count,
  maxCount = 5,
  onCompare,
  onClear,
}: ComparisonBarProps) {
  if (count === 0) return null;

  return (
    <View className="comparison-bar">
      <View className="comparison-bar__info">
        <Text className="comparison-bar__count">
          {count}/{maxCount}
        </Text>
        <Text className="comparison-bar__label">selected</Text>
      </View>
      <View className="comparison-bar__actions">
        <View className="comparison-bar__btn comparison-bar__btn--clear" onClick={onClear}>
          Clear
        </View>
        <View
          className={`comparison-bar__btn comparison-bar__btn--compare ${count < 2 ? "comparison-bar__btn--disabled" : ""}`}
          onClick={count >= 2 ? onCompare : undefined}
        >
          Compare ({count})
        </View>
      </View>
    </View>
  );
}
