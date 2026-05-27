import { View, Text } from "@tarojs/components";
import "./index.scss";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export default function EmptyState({
  title = "No results found",
  description = "Try adjusting your filters or search terms.",
}: EmptyStateProps) {
  return (
    <View className="empty-state">
      <Text className="empty-state__title">{title}</Text>
      <Text className="empty-state__desc">{description}</Text>
    </View>
  );
}
