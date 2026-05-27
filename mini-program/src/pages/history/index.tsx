import { View, Text } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import { getHistory } from "../../services/api";
import EmptyState from "../../components/EmptyState";
import "./index.scss";

export default function History() {
  const params = Taro.getCurrentInstance().router?.params;
  const modelId = params?.modelId as string;

  const [snapshots, setSnapshots] = useState<Array<Record<string, unknown>>>([]);
  const [modelName, setModelName] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!modelId) return;
    setLoading(true);
    try {
      const data = await getHistory(modelId);
      setSnapshots((data.snapshots as Array<Record<string, unknown>>) ?? []);
      setModelName(data.modelName as string);
    } catch {
      Taro.showToast({ title: "Failed to load", icon: "none" });
    } finally {
      setLoading(false);
    }
  }, [modelId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return <View className="container"><Text className="loading">Loading...</Text></View>;
  }

  return (
    <View className="container">
      <Text className="page-title">{modelName || "Model"} — Price History</Text>

      {snapshots.length === 0 ? (
        <EmptyState title="No history data" description="No price snapshots available for this model." />
      ) : (
        <View>
          {snapshots.map((snap) => {
            const priceData = snap.priceData as Record<string, unknown> | undefined;
            const inputPrice = priceData?.inputPerToken as number | undefined;

            return (
              <View key={snap.id as string} className="card history-item">
                <Text className="history-date">{snap.date as string}</Text>
                <View className="history-details">
                  <Text className="history-label">
                    Price: {inputPrice ? `$${(inputPrice * 1_000_000).toFixed(4)}/M tokens` : "N/A"}
                  </Text>
                  <Text className="history-source">Source: {snap.source as string}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
