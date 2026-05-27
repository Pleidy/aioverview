import { View, Text, ScrollView } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import { compareModels } from "../../services/api";
import EmptyState from "../../components/EmptyState";
import "./index.scss";

export default function Compare() {
  const params = Taro.getCurrentInstance().router?.params;
  const ids = (params?.ids as string) ?? "";

  const [models, setModels] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!ids) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await compareModels(ids.split(","));
      setModels((data.models as Array<Record<string, unknown>>) ?? []);
    } catch {
      Taro.showToast({ title: "Failed to load", icon: "none" });
    } finally {
      setLoading(false);
    }
  }, [ids]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!ids) {
    return (
      <View className="container">
        <EmptyState title="No models selected" description="Select models from the home page to compare." />
      </View>
    );
  }

  if (loading) {
    return <View className="container"><Text className="loading">Loading...</Text></View>;
  }

  if (models.length < 2) {
    return (
      <View className="container">
        <EmptyState title="Not enough models" description="Select at least 2 models to compare." />
      </View>
    );
  }

  return (
    <View className="container">
      <Text className="page-title">Compare Models</Text>

      <ScrollView scrollX className="compare-table">
        <View className="compare-grid">
          {/* Header row */}
          <View className="compare-row">
            <Text className="compare-label">Model</Text>
            {models.map((m) => (
              <Text key={m.id as string} className="compare-cell compare-cell--header">
                {m.name as string}
              </Text>
            ))}
          </View>

          {/* Platform */}
          <View className="compare-row">
            <Text className="compare-label">Platform</Text>
            {models.map((m) => (
              <Text key={m.id as string} className="compare-cell">
                {m.platformName as string}
              </Text>
            ))}
          </View>

          {/* Pricing */}
          <View className="compare-row">
            <Text className="compare-label">Pricing</Text>
            {models.map((m) => {
              const pricing = m.pricingInfo as Record<string, unknown> | undefined;
              const perToken = pricing?.inputPerToken as number | undefined;
              const perImage = pricing?.perImage as number | undefined;
              let price = "N/A";
              if (perToken) price = `$${(perToken * 1_000_000).toFixed(2)}/M`;
              else if (perImage) price = `$${perImage.toFixed(2)}/img`;
              return <Text key={m.id as string} className="compare-cell">{price}</Text>;
            })}
          </View>

          {/* Quality */}
          {models.some((m) => {
            const metrics = m.performanceMetrics as Record<string, unknown> | undefined;
            return metrics?.quality !== undefined;
          }) && (
            <View className="compare-row">
              <Text className="compare-label">Quality</Text>
              {models.map((m) => {
                const quality = (m.performanceMetrics as Record<string, unknown> | undefined)?.quality as number | undefined;
                return (
                  <Text key={m.id as string} className="compare-cell">
                    {quality ? `${quality.toFixed(1)}/10` : "N/A"}
                  </Text>
                );
              })}
            </View>
          )}

          {/* Latency */}
          {models.some((m) => {
            const metrics = m.performanceMetrics as Record<string, unknown> | undefined;
            return metrics?.latency !== undefined;
          }) && (
            <View className="compare-row">
              <Text className="compare-label">Latency</Text>
              {models.map((m) => {
                const latency = (m.performanceMetrics as Record<string, unknown> | undefined)?.latency as number | undefined;
                return (
                  <Text key={m.id as string} className="compare-cell">
                    {latency ? `${latency.toFixed(1)}s` : "N/A"}
                  </Text>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
