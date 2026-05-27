import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL } from "@/lib/constants";
import { ok, error } from "@/lib/api-utils";

export async function GET(_request: NextRequest) {
  try {
    const cacheKey = buildCacheKey("categories");

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        icon: true,
        sortOrder: true,
      },
    });

    await cacheSet(cacheKey, categories, CACHE_TTL.CATEGORIES);

    return ok(categories);
  } catch (err) {
    console.error("[api/categories] Error:", err);
    return error("获取类别失败", 500);
  }
}
