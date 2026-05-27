import { View, Text, Navigator } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import { getPlatform } from "../../services/api";
import ModelCard from "../../components/ModelCard";
import "./index.scss";

export default function PlatformDetail() {
  const params = Taro.getCurrentInstance().router?.params;
  const id = params?.id as string;

  const [platform, setPlatform] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getPlatform(id);
      setPlatform(data);
    } catch {
      Taro.showToast({ title: "Failed to load", icon: "none" });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <View className="container"><Text className="loading">Loading...</Text></View>;
  }

  if (!platform) return null;

  const models = (platform.models as Array<Record<string, unknown>>) ?? [];

  return (
    <View className="container">
      {/* Header */}
      <View className="card">
        <Text className="platform-name">{platform.name as string}</Text>
        <Text className="platform-type">
          {platform.type === "MODEL_VENDOR" ? "Model Vendor" : "Tool Platform"}
        </Text>
        {platform.description && (
          <Text className="platform-desc">{platform.description as string}</Text>
        )}
        <View className="platform-stats">
          <Text>{models.length} models</Text>
        </View>
      </View>

      {/* Models */}
      <Text className="section-title">Models</Text>
      {models.length === 0 ? (
        <View className="card"><Text className="empty-text">No models available.</Text></View>
      ) : (
        models.map((model: Record<string, unknown>) => (
          <ModelCard
            key={model.id as string}
            id={model.id as string}
            name={model.name as string}
            platformName={platform.name as string}
            categorySlug={(model.category as Record<string, unknown>)?.slug as string}
            pricingInfo={model.pricingInfo as Record<string, unknown> | null}
            performanceMetrics={model.performanceMetrics as Record<string, unknown> | null}
          />
        ))
      )}
    </View>
  );
}
