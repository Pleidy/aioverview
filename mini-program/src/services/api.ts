const API_BASE = "https://your-api-domain.com/api";

interface RequestOptions {
  method?: string;
  data?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", data } = options;

  return new Promise((resolve, reject) => {
    Taro.request({
      url: `${API_BASE}${path}`,
      method: method as "GET" | "POST" | "PUT" | "DELETE",
      data,
      header: { "Content-Type": "application/json" },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T);
        } else {
          reject(new Error(`Request failed: ${res.statusCode}`));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "Network error"));
      },
    });
  });
}

// --- API functions ---

export interface ModelSummary {
  id: string;
  name: string;
  platformName: string;
  categorySlug: string;
  pricingInfo: Record<string, unknown> | null;
  performanceMetrics: Record<string, unknown> | null;
  externalUrl: string | null;
}

export interface ModelsResponse {
  data: ModelSummary[];
  total: number;
  page: number;
  totalPages: number;
}

export function getModels(params: Record<string, string> = {}) {
  const qs = new URLSearchParams(params).toString();
  return request<ModelsResponse>(`/models${qs ? `?${qs}` : ""}`);
}

export function getModel(id: string) {
  return request<Record<string, unknown>>(`/models/${id}`);
}

export function getModelPlans(id: string) {
  return request<Array<Record<string, unknown>>>(`/models/${id}/plans`);
}

export function getPlatforms(type?: string) {
  const qs = type ? `?type=${type}` : "";
  return request<Array<Record<string, unknown>>>(`/platforms${qs}`);
}

export function getPlatform(id: string) {
  return request<Record<string, unknown>>(`/platforms/${id}`);
}

export function getCategories() {
  return request<Array<Record<string, unknown>>>("/categories");
}

export function searchSuggest(q: string) {
  return request<{ models: Array<{ id: string; name: string; platformName: string }>; platforms: Array<{ id: string; name: string }> }>(
    `/search/suggest?q=${encodeURIComponent(q)}`
  );
}

export function compareModels(ids: string[]) {
  return request<Record<string, unknown>>(`/compare?ids=${ids.join(",")}`);
}

export function getHistory(modelId: string, from?: string, to?: string) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();
  return request<Record<string, unknown>>(`/models/${modelId}/history${qs ? `?${qs}` : ""}`);
}

export function getLogs(params: Record<string, string> = {}) {
  const qs = new URLSearchParams(params).toString();
  return request<{ data: Array<Record<string, unknown>>; total: number; page: number; totalPages: number }>(
    `/logs${qs ? `?${qs}` : ""}`
  );
}
