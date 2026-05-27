import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL } from "@/lib/constants";
import { ok, error, parseDateParam } from "@/lib/api-utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(_request.url);

    const now = new Date();
    const defaultFrom = new Date(now.getTime() - 30 * 86400000);

    const from = parseDateParam(searchParams.get("from"), defaultFrom);
    const to = parseDateParam(searchParams.get("to"), now);

    const cacheKey = buildCacheKey(
      "model",
      id,
      "history",
      from.toISOString().split("T")[0] ?? "from",
      to.toISOString().split("T")[0] ?? "to"
    );

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const model = await prisma.model.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!model) {
      return error("模型未找到", 404);
    }

    const snapshots = await prisma.priceSnapshot.findMany({
      where: {
        modelId: id,
        date: {
          gte: from,
          lte: to,
        },
      },
      orderBy: { date: "asc" },
      select: {
        id: true,
        date: true,
        priceData: true,
        performanceData: true,
        availability: true,
        source: true,
      },
    });

    const result = {
      modelId: model.id,
      modelName: model.name,
      snapshots: snapshots.map((s) => ({
        ...s,
        date: s.date.toISOString().split("T")[0],
      })),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.HISTORY);

    return ok(result);
  } catch (err) {
    console.error("[api/models/[id]/history] Error:", err);
    return error("获取价格历史失败", 500);
  }
}
