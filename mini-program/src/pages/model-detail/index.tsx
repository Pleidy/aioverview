import { View, Text, Navigator } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import { getModel, getModelPlans } from "../../services/api";
import "./index.scss";

export default function ModelDetail() {
  const params = Taro.getCurrentInstance().router?.params;
  const id = params?.id as string;

  const [model, setModel] = useState<Record<string, unknown> | null>(null);
  const [plans, setPlans] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [modelRes, plansRes] = await Promise.all([getModel(id), getModelPlans(id)]);
      setModel(modelRes);
      setPlans(plansRes);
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

  if (!model) return null;

  return (
    <View className="container">
      <View className="card">
        <Text className="model-name">{model.name as string}</Text>
        <Text className="model-platform">{model.platform?.name as string}</Text>
        {model.description && (
          <Text className="model-desc">{model.description as string}</Text>
        )}
      </View>

      {/* Pricing */}
      {model.pricingInfo && (
        <View className="card">
          <Text className="section-title">Pricing</Text>
          {renderPricing(model.pricingInfo as Record<string, unknown>)}
        </View>
      )}

      {/* Performance */}
      {model.performanceMetrics && (
        <View className="card">
          <Text className="section-title">Performance</Text>
          {renderMetrics(model.performanceMetrics as Record<string, unknown>)}
        </View>
      )}

      {/* Plans */}
      {plans.length > 0 && (
        <View className="card">
          <Text className="section-title">Available Plans</Text>
          {plans.map((plan) => (
            <View key={plan.id as string} className="plan-item">
              <Text className="plan-name">{plan.name as string}</Text>
              <Text className="plan-price">
                {plan.priceMonthly ? `$${plan.priceMonthly}/mo` : "Varies"}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Links */}
      <View className="card actions">
        <Navigator url={`/pages/history/index?modelId=${id}`} className="action-btn">
          View Price History
        </Navigator>
        {model.externalUrl && (
          <Navigator url={model.externalUrl as string} className="action-btn action-btn--primary">
            Open Website
          </Navigator>
        )}
      </View>
    </View>
  );
}

function renderPricing(pricing: Record<string, unknown>) {
  const rows: Array<{ label: string; value: string }> = [];
  if (pricing.inputPerToken !== undefined) {
    const val = pricing.inputPerToken as number;
    rows.push({ label: "Input", value: `$${(val * 1_000_000).toFixed(2)}/M` });
  }
  if (pricing.outputPerToken !== undefined) {
    const val = pricing.outputPerToken as number;
    rows.push({ label: "Output", value: `$${(val * 1_000_000).toFixed(2)}/M` });
  }
  if (pricing.perImage !== undefined) {
    rows.push({ label: "Per Image", value: `$${(pricing.perImage as number).toFixed(2)}` });
  }

  return (
    <View>
      {rows.map((row) => (
        <View key={row.label} className="info-row">
          <Text className="info-label">{row.label}</Text>
          <Text className="info-value">{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

function renderMetrics(metrics: Record<string, unknown>) {
  const rows: Array<{ label: string; value: string }> = [];
  if (metrics.quality !== undefined) {
    rows.push({ label: "Quality", value: `${(metrics.quality as number).toFixed(1)}/10` });
  }
  if (metrics.latency !== undefined) {
    rows.push({ label: "Latency", value: `${(metrics.latency as number).toFixed(1)}s` });
  }

  return (
    <View>
      {rows.map((row) => (
        <View key={row.label} className="info-row">
          <Text className="info-label">{row.label}</Text>
          <Text className="info-value">{row.value}</Text>
        </View>
      ))}
    </View>
  );
}
