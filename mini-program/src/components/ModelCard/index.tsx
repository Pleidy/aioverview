import { View, Text, Image, Navigator } from "@tarojs/components";
import "./index.scss";

interface ModelCardProps {
  id: string;
  name: string;
  platformName: string;
  categorySlug: string;
  pricingInfo: Record<string, unknown> | null;
  performanceMetrics: Record<string, unknown> | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  text: "Text",
  image: "Image",
  video: "Video",
  audio: "Audio",
  code: "Code",
  multimodal: "Multimodal",
};

export default function ModelCard({
  id,
  name,
  platformName,
  categorySlug,
  pricingInfo,
  performanceMetrics,
}: ModelCardProps) {
  const quality = performanceMetrics?.quality as number | undefined;
  const priceLabel = pricingInfo
    ? formatPrice(pricingInfo)
    : "N/A";

  return (
    <Navigator url={`/pages/model-detail/index?id=${id}`} className="model-card">
      <View className="model-card__header">
        <Text className="model-card__name">{name}</Text>
        <Text className="model-card__badge">{CATEGORY_LABELS[categorySlug] ?? categorySlug}</Text>
      </View>
      <Text className="model-card__platform">{platformName}</Text>
      <View className="model-card__meta">
        <Text className="model-card__price">{priceLabel}</Text>
        {quality && <Text className="model-card__score">Score: {quality.toFixed(1)}</Text>}
      </View>
      {quality && (
        <View className="model-card__bar">
          <View className="model-card__bar-fill" style={{ width: `${(quality / 10) * 100}%` }} />
        </View>
      )}
    </Navigator>
  );
}

function formatPrice(pricing: Record<string, unknown>): string {
  const perToken = pricing.inputPerToken as number | undefined;
  const perImage = pricing.perImage as number | undefined;
  if (perToken !== undefined) {
    const cost = perToken * 1_000_000;
    return cost < 0.01 ? "<$0.01/M" : `$${cost.toFixed(2)}/M`;
  }
  if (perImage !== undefined) return `$${perImage.toFixed(2)}/img`;
  return "Varies";
}
