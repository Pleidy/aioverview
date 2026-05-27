import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cacheKey = buildCacheKey("model", id, "plans");

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const model = await prisma.model.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!model) {
      return error("模型未找到", 404);
    }

    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        models: {
          some: { modelId: id },
        },
      },
      include: {
        platform: {
          select: { id: true, name: true, logoUrl: true },
        },
      },
      orderBy: { priceMonthly: "asc" },
    });

    const result = plans.map((p) => ({
      id: p.id,
      name: p.name,
      platformId: p.platformId,
      platformName: p.platform.name,
      platformLogoUrl: p.platform.logoUrl,
      priceMonthly: p.priceMonthly?.toNumber() ?? null,
      priceYearly: p.priceYearly?.toNumber() ?? null,
      features: p.features,
      externalUrl: p.externalUrl,
    }));

    await cacheSet(cacheKey, result, CACHE_TTL.DETAIL);

    return ok(result);
  } catch (err) {
    console.error("[api/models/[id]/plans] Error:", err);
    return error("获取模型套餐失败", 500);
  }
}
