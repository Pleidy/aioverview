import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL, MAX_COMPARE_MODELS } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids");

    if (!idsParam) {
      return error("缺少'ids'查询参数。格式：?ids=id1,id2,id3", 400);
    }

    const ids = idsParam.split(",").map((id) => id.trim()).filter(Boolean);

    if (ids.length < 2) {
      return error("至少需要2个模型ID才能进行对比", 400);
    }

    if (ids.length > MAX_COMPARE_MODELS) {
      return error(`一次最多对比${MAX_COMPARE_MODELS}个模型`, 400);
    }

    // Sort IDs to normalize cache key
    const sortedIds = [...ids].sort();
    const cacheKey = buildCacheKey("compare", sortedIds.join("-"));

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const models = await prisma.model.findMany({
      where: { id: { in: ids } },
      include: {
        platform: {
          select: { id: true, type: true, name: true, website: true, logoUrl: true },
        },
        category: {
          select: { id: true, slug: true, name: true },
        },
        plans: {
          include: {
            plan: {
              include: {
                platform: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    if (models.length !== ids.length) {
      const foundIds = models.map((m) => m.id);
      const missing = ids.filter((id) => !foundIds.includes(id));
      return error(`以下模型未找到：${missing.join(", ")}`, 404);
    }

    const result = {
      models: models.map((m) => ({
        id: m.id,
        name: m.name,
        description: m.description,
        platformId: m.platformId,
        platformName: m.platform.name,
        platformType: m.platform.type,
        platformLogoUrl: m.platform.logoUrl,
        categoryId: m.categoryId,
        categoryName: m.category.name,
        categorySlug: m.category.slug,
        performanceMetrics: m.performanceMetrics,
        pricingInfo: m.pricingInfo,
        status: m.status,
        externalUrl: m.externalUrl,
        plans: m.plans.map((mp) => ({
          id: mp.plan.id,
          name: mp.plan.name,
          platformId: mp.plan.platformId,
          platformName: mp.plan.platform.name,
          priceMonthly: mp.plan.priceMonthly?.toNumber() ?? null,
          priceYearly: mp.plan.priceYearly?.toNumber() ?? null,
          features: mp.plan.features,
          externalUrl: mp.plan.externalUrl,
        })),
      })),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.COMPARE);

    return ok(result);
  } catch (err) {
    console.error("[api/compare] Error:", err);
    return error("获取对比数据失败", 500);
  }
}
