import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const sort = searchParams.get("sort") ?? "models";

    const cacheKey = buildCacheKey("platforms", `type=${type ?? "all"}`, `sort=${sort}`);

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const where = type && type !== "all" ? { type: type as "MODEL_VENDOR" | "TOOL_PLATFORM" } : {};

    const platforms = await prisma.platform.findMany({
      where,
      include: {
        _count: { select: { models: true } },
        models: {
          select: { performanceScore: true, name: true },
          orderBy: { performanceScore: "desc" },
          take: 1,
        },
      },
    });

    const result = platforms.map((p) => ({
      id: p.id,
      type: p.type,
      name: p.name,
      website: p.website,
      description: p.description,
      logoUrl: p.logoUrl,
      modelCount: p._count.models,
      topModel: p.models[0]?.name ?? null,
      topScore: p.models[0]?.performanceScore?.toNumber() ?? 0,
    }));

    // Sort: by topScore desc (platforms with best models first), then by modelCount desc
    result.sort((a, b) => b.topScore - a.topScore || b.modelCount - a.modelCount);

    await cacheSet(cacheKey, result, CACHE_TTL.PLATFORMS);
    return ok(result);
  } catch (err) {
    console.error("[api/platforms] Error:", err);
    return error("获取平台列表失败", 500);
  }
}
