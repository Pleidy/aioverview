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
    const cacheKey = buildCacheKey("platform", id, "plans");

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const platform = await prisma.platform.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!platform) {
      return error("平台未找到", 404);
    }

    const plans = await prisma.subscriptionPlan.findMany({
      where: { platformId: id },
      include: {
        models: {
          include: {
            model: {
              select: { id: true, name: true },
            },
          },
        },
      },
      orderBy: { priceMonthly: "asc" },
    });

    const result = plans.map((p) => ({
      id: p.id,
      name: p.name,
      platformId: p.platformId,
      priceMonthly: p.priceMonthly?.toNumber() ?? null,
      priceYearly: p.priceYearly?.toNumber() ?? null,
      features: p.features,
      externalUrl: p.externalUrl,
      models: p.models.map((m) => ({
        id: m.model.id,
        name: m.model.name,
      })),
    }));

    await cacheSet(cacheKey, result, CACHE_TTL.DETAIL);

    return ok(result);
  } catch (err) {
    console.error("[api/platforms/[id]/plans] Error:", err);
    return error("获取平台套餐失败", 500);
  }
}
