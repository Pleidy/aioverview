import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL, SEARCH_SUGGEST_LIMIT } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    if (!q || q.trim().length === 0) {
      return ok({ models: [], platforms: [] });
    }

    const query = q.trim();
    const cacheKey = buildCacheKey("search", query.toLowerCase());

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const [models, platforms] = await Promise.all([
      prisma.model.findMany({
        where: {
          status: "ACTIVE",
          OR: [
            { name: { contains: query } },
            { description: { contains: query } },
          ],
        },
        select: {
          id: true,
          name: true,
          platform: { select: { name: true } },
        },
        take: SEARCH_SUGGEST_LIMIT,
        orderBy: { name: "asc" },
      }),
      prisma.platform.findMany({
        where: {
          name: { contains: query },
        },
        select: { id: true, name: true },
        take: 4,
        orderBy: { name: "asc" },
      }),
    ]);

    const result = {
      models: models.map((m) => ({
        id: m.id,
        name: m.name,
        platformName: m.platform.name,
      })),
      platforms: platforms.map((p) => ({
        id: p.id,
        name: p.name,
      })),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.SEARCH_SUGGEST);

    return ok(result);
  } catch (err) {
    console.error("[api/search/suggest] Error:", err);
    return error("获取搜索建议失败", 500);
  }
}
