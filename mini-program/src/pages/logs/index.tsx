import { View, Text, ScrollView } from "@tarojs/components";
import { useState, useEffect, useCallback } from "react";
import Taro from "@tarojs/taro";
import { getLogs } from "../../services/api";
import EmptyState from "../../components/EmptyState";
import "./index.scss";

const LOG_TYPES: Record<string, { label: string; cls: string }> = {
  NEW_ADDITION: { label: "New", cls: "badge badge-primary" },
  PRICE_CHANGE: { label: "Price", cls: "badge badge-secondary" },
  METRICS_UPDATE: { label: "Metrics", cls: "badge" },
  DEPRECATION: { label: "Deprecated", cls: "badge badge-destructive" },
};

export default function Logs() {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getLogs({ page: String(page), pageSize: "20" });
      if (page === 1) {
        setLogs(data.data);
      } else {
        setLogs((prev) => [...prev, ...data.data]);
      }
      setTotalPages(data.totalPages);
    } catch {
      Taro.showToast({ title: "Failed to load", icon: "none" });
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Group by date
  const grouped: Record<string, Array<Record<string, unknown>>> = {};
  logs.forEach((log) => {
    const date = log.date as string;
    if (!grouped[date]) grouped[date] = [];
    grouped[date]!.push(log);
  });

  return (
    <View className="container">
      <Text className="page-title">Daily Updates</Text>

      {loading && logs.length === 0 ? (
        <View className="loading"><Text>Loading...</Text></View>
      ) : Object.keys(grouped).length === 0 ? (
        <EmptyState title="No updates" description="No recent update logs found." />
      ) : (
        <ScrollView
          scrollY
          className="log-list"
          onScrollToLower={() => {
            if (page < totalPages) setPage((p) => p + 1);
          }}
        >
          {Object.entries(grouped).map(([date, entries]) => (
            <View key={date}>
              <Text className="date-header">{date}</Text>
              {entries.map((log) => {
                const typeConfig = LOG_TYPES[log.type as string] ?? { label: log.type as string, cls: "badge" };
                return (
                  <View key={log.id as string} className="card log-entry">
                    <View className="log-entry__header">
                      <Text className={typeConfig.cls}>{typeConfig.label}</Text>
                    </View>
                    <Text className="log-entry__desc">{log.description as string}</Text>
                  </View>
                );
              })}
            </View>
          ))}
          {page < totalPages && <View className="loading-more">Loading more...</View>}
        </ScrollView>
      )}
    </View>
  );
}
