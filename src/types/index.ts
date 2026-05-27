// Shared TypeScript types matching the Prisma schema
// These are used by API routes and components for type safety

export type PlatformType = "MODEL_VENDOR" | "TOOL_PLATFORM";

export type ModelStatus = "ACTIVE" | "DEPRECATED";

export type LogType = "NEW_ADDITION" | "PRICE_CHANGE" | "METRICS_UPDATE" | "DEPRECATION";

export type LogEntityType = "MODEL" | "PLATFORM";

export interface PlatformSummary {
  id: string;
  type: PlatformType;
  name: string;
  website: string;
  description: string | null;
  logoUrl: string | null;
  modelCount?: number;
}

export interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  sortOrder: number;
}

export interface ModelSummary {
  id: string;
  name: string;
  description: string | null;
  platformId: string;
  platformName: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  performanceMetrics: Record<string, unknown> | null;
  pricingInfo: Record<string, unknown> | null;
  status: ModelStatus;
  externalUrl: string | null;
  lowestPrice?: number | null;
}

export interface ModelDetail extends ModelSummary {
  platform: PlatformSummary;
  category: CategorySummary;
  plans: PlanSummary[];
}

export interface PlanSummary {
  id: string;
  name: string;
  platformId: string;
  platformName: string;
  priceMonthly: number | null;
  priceYearly: number | null;
  features: Record<string, unknown> | null;
  externalUrl: string | null;
}

export interface PriceSnapshotPoint {
  id: string;
  date: string;
  priceData: Record<string, unknown>;
  performanceData: Record<string, unknown> | null;
  availability: boolean;
  source: string;
}

export interface CompareData {
  models: ModelDetail[];
}

export interface DailyLogEntry {
  id: string;
  date: string;
  type: LogType;
  entityType: LogEntityType;
  entityId: string;
  description: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  code?: string;
}

export interface SearchSuggestResult {
  models: { id: string; name: string; platformName: string }[];
  platforms: { id: string; name: string }[];
}
