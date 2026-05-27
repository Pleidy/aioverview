import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BarChart3, History, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CATEGORY_LABELS, type CategorySlug } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { AddToCompareButton } from "./compare-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ModelDetailPage({ params }: PageProps) {
  const { id } = await params;

  const model = await prisma.model.findUnique({
    where: { id },
    include: {
      platform: { select: { id: true, type: true, name: true, website: true, description: true, logoUrl: true } },
      category: { select: { id: true, slug: true, name: true, icon: true } },
    },
  });

  if (!model) notFound();

  const plans = await prisma.subscriptionPlan.findMany({
    where: { models: { some: { modelId: id } } },
    include: { platform: { select: { id: true, name: true, logoUrl: true } } },
    orderBy: { priceMonthly: "asc" },
  });

  const categoryLabel = CATEGORY_LABELS[model.category.slug as CategorySlug] ?? model.category.name;

  return (
    <div className="container py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link href="/" className="hover:underline">首页</Link>
        <span className="mx-2">/</span>
        <span>{model.name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{model.name}</h1>
            <Badge>{categoryLabel}</Badge>
            {model.status === "DEPRECATED" && <Badge variant="destructive">已弃用</Badge>}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 className="h-4 w-4" />
            <Link href={`/platform/${model.platform.id}`} className="hover:underline">
              {model.platform.name}
            </Link>
          </div>
          {model.description && <p className="text-muted-foreground max-w-2xl">{model.description}</p>}
        </div>

        <div className="flex gap-2 shrink-0">
          <AddToCompareButton modelId={model.id} modelName={model.name} />
          <Link href={`/history/${model.id}`}>
            <Button variant="outline" className="gap-2">
              <History className="h-4 w-4" /> 价格历史
            </Button>
          </Link>
          {model.externalUrl && (
            <a href={model.externalUrl} target="_blank" rel="noopener noreferrer">
              <Button className="gap-2">
                立即使用 <ArrowUpRight className="h-4 w-4" />
              </Button>
            </a>
          )}
        </div>
      </div>

      {/* Pricing + Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {model.pricingInfo && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5" /> 价格
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PricingTable pricing={model.pricingInfo as Record<string, unknown>} />
            </CardContent>
          </Card>
        )}

        {model.performanceMetrics && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">性能</CardTitle>
            </CardHeader>
            <CardContent>
              <MetricsTable metrics={model.performanceMetrics as Record<string, unknown>} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Subscription Plans */}
      {plans.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">可用订阅套餐（{plans.length}）</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div key={plan.id} className="rounded-lg border p-4 hover:border-primary/50 transition-colors flex flex-col">
                {/* Price + Name */}
                <div className="mb-3">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{plan.platform.name}</p>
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
                    <p className="text-xs text-muted-foreground mt-0.5">年付 ${plan.priceYearly.toFixed(0)}/年 (${(plan.priceYearly/12).toFixed(0)}/月)</p>
                  )}
                </div>
                {/* Features */}
                <div className="flex-1">
                  <PlanFeatures features={plan.features as Record<string, unknown> | null} />
                </div>
                {/* CTA */}
                {plan.externalUrl && (
                  <a href={plan.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-3">
                    <button className="w-full text-sm px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">查看官网 <ArrowUpRight className="h-3 w-3 inline ml-1" /></button>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- helper components ----

function PricingTable({ pricing }: { pricing: Record<string, unknown> }) {
  const rows: { label: string; value: string }[] = [];
  if (pricing.inputPerToken !== undefined) {
    rows.push({ label: "输入（每Token）", value: `$${((pricing.inputPerToken as number) * 1_000_000).toFixed(4)}/百万Token` });
  }
  if (pricing.outputPerToken !== undefined) {
    rows.push({ label: "输出（每Token）", value: `$${((pricing.outputPerToken as number) * 1_000_000).toFixed(4)}/百万Token` });
  }
  if (pricing.contextWindow !== undefined) {
    rows.push({ label: "上下文窗口", value: `${(pricing.contextWindow as number).toLocaleString()} tokens` });
  }
  if (pricing.perImage !== undefined) {
    rows.push({ label: "每张图片", value: `$${(pricing.perImage as number).toFixed(4)}` });
  }
  if (pricing.perVideo !== undefined) {
    rows.push({ label: "每个视频", value: `$${(pricing.perVideo as number).toFixed(3)}` });
  }
  if (pricing.payPerRequest) {
    rows.push({ label: "定价模式", value: "按请求付费" });
  }
  if (pricing.startingFrom !== undefined) {
    rows.push({ label: "起价", value: `$${(pricing.startingFrom as number).toFixed(6)}` });
  }
  return (
    <Table><TableBody>
      {rows.map((row) => (
        <TableRow key={row.label}>
          <TableCell className="text-muted-foreground">{row.label}</TableCell>
          <TableCell className="font-medium">{row.value}</TableCell>
        </TableRow>
      ))}
    </TableBody></Table>
  );
}

function MetricsTable({ metrics }: { metrics: Record<string, unknown> }) {
  const rows: { label: string; value: string }[] = [];
  if (metrics.quality !== undefined) rows.push({ label: "质量评分", value: `${(metrics.quality as number).toFixed(1)}/10` });
  if (metrics.latency !== undefined) rows.push({ label: "延迟", value: `${(metrics.latency as number).toFixed(1)}s` });
  if (metrics.throughput !== undefined) rows.push({ label: "吞吐量", value: String(metrics.throughput) });
  return (
    <Table><TableBody>
      {rows.map((row) => (
        <TableRow key={row.label}>
          <TableCell className="text-muted-foreground">{row.label}</TableCell>
          <TableCell className="font-medium">{row.value}</TableCell>
        </TableRow>
      ))}
    </TableBody></Table>
  );
}

function PlanFeatures({ features }: { features: Record<string, unknown> | null }) {
  if (!features) return <span className="text-muted-foreground">-</span>;
  const includes = features.includes as string[] | undefined;
  const limits = features.limits as Record<string, string> | undefined;
  const highlights = features.highlights as string[] | undefined;
  return (
    <div className="text-xs space-y-1">
      {includes && includes.length > 0 && (
        <ul className="list-disc list-inside space-y-0.5">
          {includes.slice(0, 4).map((f, i) => (<li key={i}>{f}</li>))}
          {includes.length > 4 && <li className="text-muted-foreground">+{includes.length - 4} 更多</li>}
        </ul>
      )}
      {limits && Object.keys(limits).length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {Object.entries(limits).map(([k, v]) => (
            <span key={k} className="bg-muted px-1.5 py-0.5 rounded text-[10px]">{k}: {v}</span>
          ))}
        </div>
      )}
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {highlights.map((h, i) => (
            <span key={i} className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300 px-1.5 py-0.5 rounded text-[10px]">{h}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Re-exported inline to avoid barrel import issues */
function Button({
  children, variant = "default", size = "sm", className = "", ...rest
}: {
  children: React.ReactNode;
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary" | "link";
  size?: "sm" | "default" | "lg" | "icon";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<string, string> = {
    default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
    outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
    destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
    link: "text-primary underline-offset-4 hover:underline",
  };
  const sizes: Record<string, string> = { sm: "h-8 rounded-md px-3 text-xs", default: "h-9 px-4 py-2", lg: "h-10 rounded-md px-8", icon: "h-9 w-9" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>{children}</button>;
}
