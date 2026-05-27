"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS, type CategorySlug } from "@/lib/constants";

interface CompareModel {
  id: string;
  name: string;
  platformName: string;
  platformType: string;
  platformLogoUrl: string | null;
  categorySlug: string;
  categoryName: string;
  pricingInfo: Record<string, unknown> | null;
  performanceMetrics: Record<string, unknown> | null;
  externalUrl: string | null;
  plans: Array<{
    name: string;
    priceMonthly: number | null;
    platformName: string;
  }>;
}

interface CompareResponse {
  models: CompareModel[];
}

export default function ComparePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ids = searchParams.get("ids") ?? "";

  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());

  const fetchData = useCallback(async () => {
    if (!ids) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/compare?ids=${encodeURIComponent(ids)}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Failed to load" }));
        throw new Error(err.error || "加载对比数据失败");
      }
      const result: CompareResponse = await res.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误");
    } finally {
      setLoading(false);
    }
  }, [ids]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function removeModel(id: string) {
    setRemovedIds((prev) => new Set(prev).add(id));
  }

  function getVisibleModels(): CompareModel[] {
    if (!data) return [];
    return data.models.filter((m) => !removedIds.has(m.id));
  }

  if (loading) return <div className="container py-8"><LoadingSkeleton variant="table" /></div>;
  if (error) return <div className="container py-8"><ErrorMessage message={error} onRetry={fetchData} /></div>;
  if (!ids) {
    return (
      <div className="container py-8">
        <EmptyState
          title="未选择模型"
          description="请从首页选择至少2个模型进行对比。"
          actionLabel="返回首页"
          onAction={() => router.push("/")}
        />
      </div>
    );
  }

  const visibleModels = getVisibleModels();
  if (visibleModels.length < 2) {
    return (
      <div className="container py-8">
        <EmptyState
          title="模型不足"
          description="至少需要2个模型才能进行对比。"
          actionLabel="返回首页"
          onAction={() => router.push("/")}
        />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline flex items-center gap-1 mb-1">
            <ArrowLeft className="h-4 w-4" /> 返回列表
          </Link>
          <h1 className="text-2xl font-bold">模型对比</h1>
          <p className="text-sm text-muted-foreground">正在对比{visibleModels.length}个模型</p>
        </div>
      </div>

      {/* Comparison Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-48 sticky left-0 bg-background">指标</TableHead>
                {visibleModels.map((model) => (
                  <TableHead key={model.id} className="min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <Link href={`/model/${model.id}`} className="font-semibold hover:underline">
                          {model.name}
                        </Link>
                        <div className="text-xs text-muted-foreground font-normal">
                          {model.platformName}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => removeModel(model.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Category */}
              <MetricRow
                label="类别"
                values={visibleModels.map((m) => (
                  <Badge key={m.id} variant="secondary">{CATEGORY_LABELS[m.categorySlug as CategorySlug] ?? m.categoryName}</Badge>
                ))}
              />

              {/* Platform Type */}
              <MetricRow
                label="平台类型"
                values={visibleModels.map((m) => (
                  <Badge key={m.id} variant={m.platformType === "MODEL_VENDOR" ? "default" : "secondary"}>
                    {m.platformType === "MODEL_VENDOR" ? "模型厂商" : "工具平台"}
                  </Badge>
                ))}
              />

              {/* Pricing */}
              <MetricRow
                label="价格"
                highlight="best"
                values={visibleModels.map((m) => {
                  const price = formatPriceShort(m.pricingInfo);
                  return <span key={m.id} className="text-sm">{price}</span>;
                })}
              />

              {/* Performance Quality Score */}
              {visibleModels.some((m) => m.performanceMetrics?.quality) && (
                <MetricRow
                  label="质量评分"
                  highlight="best"
                  values={visibleModels.map((m) => {
                    const score = m.performanceMetrics?.quality as number | undefined;
                    return (
                      <span key={m.id} className={cn("text-sm font-medium", score ? "" : "text-muted-foreground")}>
                        {score !== undefined ? `${score.toFixed(1)}/10` : "N/A"}
                      </span>
                    );
                  })}
                />
              )}

              {/* Latency */}
              {visibleModels.some((m) => m.performanceMetrics?.latency) && (
                <MetricRow
                  label="延迟"
                  highlight="best"
                  values={visibleModels.map((m) => {
                    const lat = m.performanceMetrics?.latency as number | undefined;
                    return (
                      <span key={m.id} className="text-sm">
                        {lat !== undefined ? `${lat.toFixed(1)}s` : "N/A"}
                      </span>
                    );
                  })}
                />
              )}

              {/* Throughput */}
              {visibleModels.some((m) => m.performanceMetrics?.throughput) && (
                <MetricRow
                  label="吞吐量"
                  highlight="best"
                  values={visibleModels.map((m) => {
                    const tp = m.performanceMetrics?.throughput;
                    return (
                      <span key={m.id} className="text-sm">
                        {tp !== undefined ? String(tp) : "N/A"}
                      </span>
                    );
                  })}
                />
              )}

              {/* Context Window */}
              {visibleModels.some((m) => {
                const info = m.pricingInfo;
                return info && "contextWindow" in info;
              }) && (
                <MetricRow
                  label="上下文窗口"
                  highlight="best"
                  values={visibleModels.map((m) => {
                    const ctx = m.pricingInfo?.contextWindow as number | undefined;
                    return (
                      <span key={m.id} className="text-sm">
                        {ctx !== undefined ? `${(ctx / 1000).toFixed(0)}K tokens` : "N/A"}
                      </span>
                    );
                  })}
                />
              )}

              {/* Subscription Plans */}
              <MetricRow
                label="可用套餐"
                values={visibleModels.map((m) => (
                  <div key={m.id} className="space-y-1">
                    {m.plans.length > 0 ? (
                      m.plans.slice(0, 3).map((p, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-medium">{p.name}</span>
                          {p.priceMonthly !== null && (
                            <span className="text-muted-foreground ml-1">
                              (${p.priceMonthly.toFixed(0)}/mo)
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </div>
                ))}
              />
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricRow({
  label,
  values,
  highlight,
}: {
  label: string;
  values: React.ReactNode[];
  highlight?: "best" | "worst";
}) {
  // For highlighting, we'd need numeric comparison. Simplifying to just render.
  return (
    <TableRow>
      <TableCell className="font-medium text-muted-foreground sticky left-0 bg-background">
        {label}
      </TableCell>
      {values.map((val, i) => (
        <TableCell key={i}>{val}</TableCell>
      ))}
    </TableRow>
  );
}

function formatPriceShort(pricing: Record<string, unknown> | null): string {
  if (!pricing) return "暂无";
  const perToken = pricing.inputPerToken as number | undefined;
  const perImage = pricing.perImage as number | undefined;
  const perVideo = pricing.perVideo as number | undefined;

  if (perToken !== undefined) {
    const cost = perToken * 1_000_000;
    if (cost < 0.01) return "<$0.01/M";
    return `$${cost.toFixed(2)}/M`;
  }
  if (perImage !== undefined) return `$${perImage.toFixed(2)}/张`;
  if (perVideo !== undefined) return `$${perVideo.toFixed(3)}/个`;
  return "不定";
}
