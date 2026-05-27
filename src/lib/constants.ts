export const CACHE_TTL = {
  HOMEPAGE: 300, DETAIL: 600, CATEGORIES: 600,
  SEARCH_SUGGEST: 60, COMPARE: 300, HISTORY: 600, LOGS: 300, PLATFORMS: 600,
} as const;

export const CATEGORY_SLUGS = ["text","image","video","audio","code","multimodal"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  text: "文本生成", image: "图像生成", video: "视频生成",
  audio: "音频与语音", code: "代码生成", multimodal: "多模态",
};

export const SORT_OPTIONS = [
  { value: "comprehensive", label: "综合排序" },
  { value: "price", label: "价格（从低到高）" },
  { value: "performance", label: "性能排序" },
  { value: "newest", label: "最新上架" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const PLATFORM_TYPE_OPTIONS = [
  { value: "all", label: "全部平台" },
  { value: "MODEL_VENDOR", label: "模型厂商" },
  { value: "TOOL_PLATFORM", label: "工具平台" },
] as const;
export type PlatformTypeOption = (typeof PLATFORM_TYPE_OPTIONS)[number]["value"];

export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const MAX_COMPARE_MODELS = 5;
export const SEARCH_SUGGEST_LIMIT = 8;

/** USD to CNY exchange rate */
export const CNY_RATE = 7.25;
