import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, buildCacheKey } from "@/lib/cache";
import { CACHE_TTL, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { ok, error, parseNumberParam } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category");
    const platformType = searchParams.get("platformType");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "comprehensive";
    const page = parseNumberParam(searchParams.get("page"), 1);
    const pageSize = parseNumberParam(searchParams.get("pageSize"), DEFAULT_PAGE_SIZE);

    // Build cache key from all params
    const cacheKey = buildCacheKey(
      "models",
      `cat=${category ?? "all"}`,
      `type=${platformType ?? "all"}`,
      `q=${search ?? ""}`,
      `sort=${sort}`,
      `p=${page}`,
      `ps=${pageSize}`
    );

    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) return ok(cached);

    // Build Prisma where clause
    const where: Prisma.ModelWhereInput = {
      status: "ACTIVE",
    };

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (platformType && platformType !== "all") {
      where.platform = { type: platformType as Prisma.EnumPlatformTypeFilter["equals"] };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { platform: { name: { contains: search } } },
      ];
    }

    // Build orderBy
    let orderBy: Prisma.ModelOrderByWithRelationInput;
    switch (sort) {
      case "price":
        orderBy = { minPrice: "asc" };
        break;
      case "performance":
        orderBy = { performanceScore: "desc" };
        break;
      case "newest":
        orderBy = { releaseDate: "desc" };
        break;
      default:
        // "comprehensive": sort by performanceScore desc, then minPrice asc
        orderBy = { performanceScore: "desc" };
    }

    const [models, total] = await Promise.all([
      prisma.model.findMany({
        where,
        include: {
          platform: { select: { id: true, name: true, type: true, logoUrl: true } },
          category: { select: { id: true, slug: true, name: true } },
        },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.model.count({ where }),
    ]);

    const result = {
      data: models.map((m) => ({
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
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
        releaseDate: m.releaseDate,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };

    await cacheSet(cacheKey, result, CACHE_TTL.HOMEPAGE);

    return ok(result);
  } catch (err) {
    console.error("[api/models] Error:", err);
    return error("获取模型失败", 500);
  }
}
