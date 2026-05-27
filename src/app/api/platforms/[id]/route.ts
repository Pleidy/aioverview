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
    const cacheKey = buildCacheKey("platform", id);

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const platform = await prisma.platform.findUnique({
      where: { id },
      include: {
        models: {
          where: { status: "ACTIVE" },
          include: {
            category: { select: { id: true, slug: true, name: true } },
          },
          orderBy: { name: "asc" },
        },
        _count: {
          select: { models: true, subscriptionPlans: true },
        },
      },
    });

    if (!platform) {
      return error("平台未找到", 404);
    }

    await cacheSet(cacheKey, platform, CACHE_TTL.DETAIL);

    return ok(platform);
  } catch (err) {
    console.error("[api/platforms/[id]] Error:", err);
    return error("获取平台信息失败", 500);
  }
}
