import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { ok, error, parseNumberParam } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseNumberParam(searchParams.get("page"), 1);
    const pageSize = parseNumberParam(searchParams.get("pageSize"), DEFAULT_PAGE_SIZE);
    const type = searchParams.get("type");
    const date = searchParams.get("date");

    const cacheKey = buildCacheKey(
      "logs",
      `type=${type ?? "all"}`,
      `date=${date ?? "all"}`,
      `p=${page}`,
      `ps=${pageSize}`
    );

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    const where: Record<string, unknown> = {};
    if (type && type !== "all") where.type = type;
    if (date) where.date = new Date(date);

    const [logs, total] = await Promise.all([
      prisma.dailyLog.findMany({
        where,
        orderBy: { date: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.dailyLog.count({ where }),
    ]);

    const result = {
      data: logs.map((l) => ({
        ...l,
        date: l.date.toISOString().split("T")[0],
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.LOGS);

    return ok(result);
  } catch (err) {
    console.error("[api/logs] Error:", err);
    return error("获取日志失败", 500);
  }
}
