"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface Snapshot {
  id: string;
  date: string;
  priceData: Record<string, unknown>;
  performanceData: Record<string, unknown> | null;
  availability: boolean;
  source: string;
}

interface HistoryResponse {
  modelId: string;
  modelName: string;
  snapshots: Snapshot[];
}

export default function HistoryPage() {
  const params = useParams();
  const modelId = params.modelId as string;

  const [data, setData] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0] ?? "";
  });
  const [to, setTo] = useState(() => new Date().toISOString().split("T")[0] ?? "");

  const fetchData = useCallback(async () => {
    if (!modelId) return;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const res = await fetch(`/api/models/${modelId}/history?${params.toString()}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error("模型未找到");
        throw new Error("加载历史数据失败");
      }
      const result: HistoryResponse = await res.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误");
    } finally {
      setLoading(false);
    }
  }, [modelId, from, to]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Prepare chart data
  const chartData = data?.snapshots
    ?.filter((s) => s.availability)
    .map((s) => {
      const inputPrice = s.priceData?.inputPerToken as number | undefined;
      const outputPrice = s.priceData?.outputPerToken as number | undefined;
      return {
        date: s.date,
        inputCost: inputPrice ? inputPrice * 1_000_000 : null,
        outputCost: outputPrice ? outputPrice * 1_000_000 : null,
        quality: (s.performanceData?.quality as number) ?? null,
      };
    }) ?? [];

  return (
    <div className="container py-8 space-y-6">
      {/* Breadcrumb */}
      <div>
        <Link href={`/model/${modelId}`} className="text-sm text-muted-foreground hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> 返回模型详情
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold">{data?.modelName ?? "加载中..."} — 价格历史</h1>
        <p className="text-sm text-muted-foreground">跟踪价格和性能随时间的变化</p>
      </div>

      {/* Date Range Picker */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="from" className="text-sm text-muted-foreground">从</label>
          <Input
            id="from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-40"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="to" className="text-sm text-muted-foreground">至</label>
          <Input
            id="to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-40"
          />
        </div>
        <Button onClick={fetchData} variant="default" size="sm">应用</Button>
      </div>

      {loading ? (
        <LoadingSkeleton variant="detail" />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchData} />
      ) : !data || data.snapshots.length === 0 ? (
        <EmptyState
          title="暂无历史数据"
          description="所选日期范围内没有可用的价格快照。"
        />
      ) : (
        <div className="space-y-8">
          {/* Price Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">价格趋势（每百万Token）</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    {chartData.some((d) => d.inputCost !== null) && (
                      <Line
                        type="monotone"
                        dataKey="inputCost"
                        name="输入成本（美元/百万Token）"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    )}
                    {chartData.some((d) => d.outputCost !== null) && (
                      <Line
                        type="monotone"
                        dataKey="outputCost"
                        name="输出成本（美元/百万Token）"
                        stroke="#dc2626"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Daily Snapshots Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">每日快照</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>日期</TableHead>
                    <TableHead>可用性</TableHead>
                    <TableHead>输入价格（/百万Token）</TableHead>
                    <TableHead>输出价格（/百万Token）</TableHead>
                    <TableHead>质量评分</TableHead>
                    <TableHead>来源</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.snapshots.map((snap, i) => {
                    const prevSnap = i > 0 ? data.snapshots[i - 1] : null;
                    const prevInput = prevSnap?.priceData?.inputPerToken as number | undefined;
                    const currInput = snap.priceData?.inputPerToken as number | undefined;
                    const priceChange = prevInput && currInput ? currInput - prevInput : 0;

                    return (
                      <TableRow key={snap.id}>
                        <TableCell>{snap.date}</TableCell>
                        <TableCell>
                          <span className={cn("text-xs", snap.availability ? "text-green-600" : "text-red-600")}>
                            {snap.availability ? "可用" : "不可用"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {currInput !== undefined ? `$${(currInput * 1_000_000).toFixed(4)}` : "N/A"}
                            {priceChange !== 0 && (
                              <span className={cn("flex items-center text-xs", priceChange < 0 ? "text-green-600" : "text-red-600")}>
                                {priceChange < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                                {((Math.abs(priceChange) / (prevInput ?? 1)) * 100).toFixed(1)}%
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {(snap.priceData?.outputPerToken as number) !== undefined
                            ? `$${((snap.priceData?.outputPerToken as number) * 1_000_000).toFixed(4)}`
                            : "N/A"}
                        </TableCell>
                        <TableCell>
                          {(snap.performanceData?.quality as number) !== undefined
                            ? `${(snap.performanceData?.quality as number).toFixed(1)}/10`
                            : "N/A"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{snap.source}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
