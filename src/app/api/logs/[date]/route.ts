import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  try {
    const { date: dateStr } = await params;
    const cacheKey = buildCacheKey("logs", dateStr);

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return error("日期格式无效，请使用YYYY-MM-DD格式。", 400);
    }

    const modelsOnDate = await prisma.priceSnapshot.findMany({
      where: { date },
      distinct: ["modelId"],
      include: {
        model: {
          select: {
            id: true,
            name: true,
            pricingInfo: true,
            performanceMetrics: true,
            platform: { select: { name: true } },
            category: { select: { slug: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = {
      date: dateStr,
      models: modelsOnDate.map((s) => ({
        modelId: s.model.id,
        modelName: s.model.name,
        platformName: s.model.platform.name,
        categorySlug: s.model.category.slug,
        categoryName: s.model.category.name,
        pricingInfo: s.model.pricingInfo,
        performanceMetrics: s.model.performanceMetrics,
        availability: s.availability,
      })),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.LOGS);

    return ok(result);
  } catch (err) {
    console.error("[api/logs/[date]] Error:", err);
    return error("获取每日快照失败", 500);
  }
}
