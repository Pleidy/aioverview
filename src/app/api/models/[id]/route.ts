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
    const cacheKey = buildCacheKey("model", id);

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const model = await prisma.model.findUnique({
      where: { id },
      include: {
        platform: {
          select: { id: true, type: true, name: true, website: true, description: true, logoUrl: true },
        },
        category: {
          select: { id: true, slug: true, name: true, icon: true },
        },
      },
    });

    if (!model) {
      return error("模型未找到", 404);
    }

    await cacheSet(cacheKey, model, CACHE_TTL.DETAIL);

    return ok(model);
  } catch (err) {
    console.error("[api/models/[id]] Error:", err);
    return error("获取模型失败", 500);
  }
}
