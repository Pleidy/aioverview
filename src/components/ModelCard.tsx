"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, GitCompare } from "lucide-react";
import { CATEGORY_LABELS, type CategorySlug } from "@/lib/constants";

interface ModelCardProps {
  id: string;
  name: string;
  description: string | null;
  platformName: string;
  platformLogoUrl: string | null;
  categorySlug: string;
  pricingInfo: Record<string, unknown> | null;
  performanceMetrics: Record<string, unknown> | null;
  externalUrl: string | null;
  onCompare?: (id: string) => void;
  isSelected?: boolean;
}

export function ModelCard({
  id,
  name,
  description,
  platformName,
  platformLogoUrl,
  categorySlug,
  pricingInfo,
  performanceMetrics,
  externalUrl,
  onCompare,
  isSelected,
}: ModelCardProps) {
  const categoryLabel = CATEGORY_LABELS[categorySlug as CategorySlug] ?? categorySlug;

  const priceLabel = pricingInfo
    ? formatPrice(pricingInfo)
    : "价格暂无";

  const qualityScore = performanceMetrics?.quality as number | undefined;

  return (
    <Card className={isSelected ? "ring-2 ring-primary" : ""}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/model/${id}`}
              className="font-semibold text-base hover:underline truncate block"
            >
              {name}
            </Link>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">{platformName}</span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {categoryLabel}
              </Badge>
            </div>
          </div>
          {platformLogoUrl && (
            <img
              src={platformLogoUrl}
              alt={platformName}
              className="h-6 w-6 rounded object-contain"
            />
          )}
        </div>

        {description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
        )}

        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-muted-foreground">价格：</span>
            <span className="font-medium">{priceLabel}</span>
          </div>
          {qualityScore && (
            <div>
              <span className="text-muted-foreground">评分：</span>
              <span className="font-medium">{qualityScore.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Performance bar */}
        {qualityScore && (
          <div className="w-full bg-muted rounded-full h-1.5">
            <div
              className="bg-primary h-1.5 rounded-full transition-all"
              style={{ width: `${(qualityScore / 10) * 100}%` }}
            />
          </div>
        )}
      </CardContent>

      <CardFooter className="px-4 pb-4 pt-0 flex gap-2">
        <Link href={`/model/${id}`} className="flex-1">
          <Button variant="default" size="sm" className="w-full gap-1">
            详情 <ArrowUpRight className="h-3 w-3" />
          </Button>
        </Link>
        {onCompare && (
          <Button
            variant={isSelected ? "default" : "outline"}
            size="sm"
            onClick={() => onCompare(id)}
            className="gap-1"
          >
            <GitCompare className="h-3 w-3" />
            {isSelected ? "已选择" : "对比"}
          </Button>
        )}
        {externalUrl && (
          <a href={externalUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </a>
        )}
      </CardFooter>
    </Card>
  );
}

function formatPrice(pricing: Record<string, unknown>): string {
  const perToken = pricing.inputPerToken as number | undefined;
  const perImage = pricing.perImage as number | undefined;
  const perVideo = pricing.perVideo as number | undefined;
  const payPerRequest = pricing.payPerRequest as boolean | undefined;
  const payPerSecond = pricing.payPerSecond as boolean | undefined;

  if (perToken !== undefined) {
    const costPer1M = perToken * 1_000_000;
    if (costPer1M < 0.01) return "<$0.01/百万Token";
    return `$${costPer1M.toFixed(2)}/百万Token`;
  }
  if (perImage !== undefined) return `$${perImage.toFixed(2)}/张`;
  if (perVideo !== undefined) return `$${perVideo.toFixed(3)}/个视频`;
  if (payPerRequest) return "按请求付费";
  if (payPerSecond) return "按秒付费";

  return "不定";
}
