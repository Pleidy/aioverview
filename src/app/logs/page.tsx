"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { cn } from "@/lib/utils";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

interface LogEntry {
  id: string;
  date: string;
  type: "NEW_ADDITION" | "PRICE_CHANGE" | "METRICS_UPDATE" | "DEPRECATION";
  entityType: "MODEL" | "PLATFORM";
  entityId: string;
  description: string;
  createdAt: string;
}

interface LogsResponse {
  data: LogEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const LOG_TYPE_CONFIG = {
  NEW_ADDITION: { label: "新增", variant: "default" as const },
  PRICE_CHANGE: { label: "价格变更", variant: "secondary" as const },
  METRICS_UPDATE: { label: "指标更新", variant: "outline" as const },
  DEPRECATION: { label: "已弃用", variant: "destructive" as const },
};

export default function LogsPage() {
  const [data, setData] = useState<LogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("pageSize", String(DEFAULT_PAGE_SIZE));
      if (typeFilter !== "all") params.set("type", typeFilter);

      const res = await fetch(`/api/logs?${params.toString()}`);
      if (!res.ok) throw new Error("加载日志失败");
      const result: LogsResponse = await res.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误");
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Group logs by date
  const groupedByDate = data?.data.reduce<Record<string, LogEntry[]>>((acc, log) => {
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date]!.push(log);
    return acc;
  }, {}) ?? {};

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">每日更新日志</h1>
        <p className="text-sm text-muted-foreground">跟踪AI模型平台的变更动态</p>
      </div>

      {/* Type Filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => { setTypeFilter("all"); setPage(1); }}
          className={cn(
            "px-3 py-1.5 text-sm rounded-md",
            typeFilter === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          )}
        >
          全部
        </button>
        {Object.entries(LOG_TYPE_CONFIG).map(([key, config]) => (
          <button
            key={key}
            onClick={() => { setTypeFilter(key); setPage(1); }}
            className={cn(
              "px-3 py-1.5 text-sm rounded-md",
              typeFilter === key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            {config.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSkeleton variant="table" />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchData} />
      ) : Object.keys(groupedByDate).length === 0 ? (
        <EmptyState
          title="未找到日志"
          description="所选筛选条件下没有可用的更新日志。"
        />
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByDate).map(([date, logs]) => (
            <div key={date}>
              <h2 className="text-lg font-semibold mb-3 sticky top-14 bg-background py-2 z-10">
                {date}
              </h2>
              <div className="space-y-2">
                {logs.map((log) => {
                  const config = LOG_TYPE_CONFIG[log.type];
                  const entityPath = log.entityType === "MODEL" ? "/model/" : "/platform/";

                  return (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Badge variant={config.variant} className="shrink-0 mt-0.5">
                        {config.label}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`${entityPath}${log.entityId}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {log.entityId}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {log.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </Button>
              <span className="flex items-center text-sm text-muted-foreground">
                第{data.page}页，共{data.totalPages}页
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                下一页
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
