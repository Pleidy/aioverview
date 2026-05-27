"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Globe, Building2, Package, LayoutGrid, List } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { ModelCard } from "@/components/ModelCard";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

interface PlatformDetail {
  id: string;
  type: string;
  name: string;
  website: string;
  description: string | null;
  logoUrl: string | null;
  models: Array<{
    id: string;
    name: string;
    description: string | null;
    category: { id: string; slug: string; name: string };
    pricingInfo: Record<string, unknown> | null;
    performanceMetrics: Record<string, unknown> | null;
    externalUrl: string | null;
    status: string;
  }>;
  _count: {
    models: number;
    subscriptionPlans: number;
  };
}

interface PlanItem {
  id: string;
  name: string;
  priceMonthly: number | null;
  priceYearly: number | null;
  features: Record<string, unknown> | null;
  externalUrl: string | null;
  models: { id: string; name: string }[];
}

export default function PlatformDetailPage() {
  const params = useParams();
  const [platform, setPlatform] = useState<PlatformDetail | null>(null);
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "card">("list");

  const id = params.id as string;

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    try {
      const [platformRes, plansRes] = await Promise.all([
        fetch(`/api/platforms/${id}`),
        fetch(`/api/platforms/${id}/plans`),
      ]);

      if (!platformRes.ok) {
        if (platformRes.status === 404) throw new Error("平台未找到");
        throw new Error("加载平台失败");
      }

      const platformData: PlatformDetail = await platformRes.json();
      setPlatform(platformData);

      if (plansRes.ok) {
        const plansData: PlanItem[] = await plansRes.json();
        setPlans(plansData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <div className="container py-8"><LoadingSkeleton variant="detail" /></div>;
  if (error) return <div className="container py-8"><ErrorMessage message={error} onRetry={fetchData} /></div>;
  if (!platform) return null;

  return (
    <div className="container py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">首页</Link>
        <span className="mx-2">/</span>
        <span>{platform.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-6 sm:items-start">
        {platform.logoUrl ? (
          <img src={platform.logoUrl} alt={platform.name} className="h-16 w-16 rounded object-contain" />
        ) : (
          <div className="h-16 w-16 rounded bg-muted flex items-center justify-center">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{platform.name}</h1>
            <Badge variant={platform.type === "MODEL_VENDOR" ? "default" : "secondary"}>
              {platform.type === "MODEL_VENDOR" ? "模型厂商" : "工具平台"}
            </Badge>
          </div>
          {platform.description && (
            <p className="text-muted-foreground max-w-2xl">{platform.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Package className="h-4 w-4" /> {platform._count.models} 个模型
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Badge variant="outline" className="text-xs">{platform._count.subscriptionPlans} 个套餐</Badge>
            </span>
            <a href={platform.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
              <Globe className="h-4 w-4" /> 官网
            </a>
          </div>
        </div>
      </div>

      {/* Tabs: Models / Subscription Plans */}
      <Tabs defaultValue="models">
        <div className="flex items-center justify-between mb-3">
          <TabsList>
            <TabsTrigger value="models">模型（{platform._count.models}）</TabsTrigger>
            <TabsTrigger value="plans">订阅套餐（{platform._count.subscriptionPlans}）</TabsTrigger>
          </TabsList>
          <div className="flex border rounded-md">
            <button onClick={() => setViewMode("list")} className={`px-2 py-1.5 ${viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}><List className="h-4 w-4" /></button>
            <button onClick={() => setViewMode("card")} className={`px-2 py-1.5 ${viewMode === "card" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}><LayoutGrid className="h-4 w-4" /></button>
          </div>
        </div>

        <TabsContent value="models">
          {platform.models.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">暂无可用模型。</div>
          ) : viewMode === "list" ? (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-3 py-2.5 font-medium text-muted-foreground text-xs">模型名称</th>
                    <th className="text-left px-3 py-2.5 font-medium text-muted-foreground text-xs">分类</th>
                    <th className="text-left px-3 py-2.5 font-medium text-muted-foreground text-xs">描述</th>
                    <th className="text-center px-3 py-2.5 font-medium text-muted-foreground text-xs">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {platform.models.map((m) => (
                    <tr key={m.id} className="border-b hover:bg-muted/30">
                      <td className="px-3 py-2.5">
                        <Link href={`/model/${m.id}`} className="font-medium hover:underline text-sm">{m.name}</Link>
                      </td>
                      <td className="px-3 py-2.5"><Badge variant="secondary" className="text-[10px]">{m.category.name}</Badge></td>
                      <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-md line-clamp-1">{m.description ?? "—"}</td>
                      <td className="px-3 py-2.5 text-center">
                        <Link href={`/model/${m.id}`}><button className="text-[11px] px-2 py-1 rounded hover:bg-accent">详情 <ArrowUpRight className="h-3 w-3 inline" /></button></Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {platform.models.map((model) => (
                <ModelCard key={model.id} id={model.id} name={model.name} description={model.description}
                  platformName={platform.name} platformLogoUrl={platform.logoUrl} categorySlug={model.category.slug}
                  pricingInfo={model.pricingInfo} performanceMetrics={model.performanceMetrics} externalUrl={model.externalUrl} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="plans">
          {plans.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">暂无订阅套餐。</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <div key={plan.id} className="rounded-lg border p-4 hover:border-primary/50 transition-colors flex flex-col">
                  <div className="mb-3">
                    <h3 className="font-semibold">{plan.name}</h3>
                  </div>
                  <div className="mb-3">
                    {plan.priceMonthly != null ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold">${plan.priceMonthly.toFixed(0)}</span>
                        <span className="text-sm text-muted-foreground">/月</span>
                      </div>
                    ) : (
                      <span className="text-lg font-semibold text-muted-foreground">定制价格</span>
                    )}
                    {plan.priceYearly != null && (
                      <p className="text-xs text-muted-foreground mt-0.5">年付 ${plan.priceYearly.toFixed(0)}/年</p>
                    )}
                  </div>
                  {/* Included models */}
                  {plan.models && plan.models.length > 0 && (
                    <div className="mb-2">
                      <p className="text-[10px] text-muted-foreground mb-1">包含模型</p>
                      <div className="flex flex-wrap gap-1">
                        {plan.models.map((m: any) => (
                          <Link key={m.id} href={`/model/${m.id}`}>
                            <Badge variant="outline" className="text-[10px] cursor-pointer hover:bg-accent">{m.name}</Badge>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Features from JSON */}
                  {plan.features && <PlanCard features={plan.features as Record<string, unknown> | null} />}
                  <div className="flex-1" />
                  {plan.externalUrl && (
                    <a href={plan.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-3">
                      <button className="w-full text-sm px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">查看官网 <ArrowUpRight className="h-3 w-3 inline ml-1" /></button>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PlanCard({ features }: { features: Record<string, unknown> | null }) {
  if (!features) return null;
  const includes = features.includes as string[] | undefined;
  const limits = features.limits as Record<string, string> | undefined;
  const highlights = features.highlights as string[] | undefined;
  return (
    <div className="text-xs space-y-1.5">
      {includes && includes.length > 0 && (
        <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
          {includes.slice(0, 5).map((f, i) => (<li key={i}>{f}</li>))}
          {includes.length > 5 && <li className="text-muted-foreground">+{includes.length - 5} 更多</li>}
        </ul>
      )}
      {limits && Object.keys(limits).length > 0 && (
        <div className="flex flex-wrap gap-1">
          {Object.entries(limits).map(([k, v]) => (
            <span key={k} className="bg-muted px-1.5 py-0.5 rounded text-[10px]">{k}: {v}</span>
          ))}
        </div>
      )}
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {highlights.map((h, i) => (
            <span key={i} className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300 px-1.5 py-0.5 rounded text-[10px]">{h}</span>
          ))}
        </div>
      )}
    </div>
  );
}
