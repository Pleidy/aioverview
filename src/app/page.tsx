"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { CategoryTabs } from "@/components/CategoryTabs";
import { SortSelector } from "@/components/SortSelector";
import { ComparisonBar } from "@/components/ComparisonBar";
import { EmptyState } from "@/components/EmptyState";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { PAGE_SIZE_OPTIONS, DEFAULT_PAGE_SIZE, CATEGORY_LABELS, CNY_RATE } from "@/lib/constants";
import type { CategorySlug } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LayoutGrid, List, ArrowUpRight, GitCompare, Globe, Cpu, Wrench } from "lucide-react";

type ViewTab = "models" | "vendors" | "tools";

interface ModelItem {
  id: string; name: string; description: string | null;
  platformId: string; platformName: string; platformType: string; platformLogoUrl: string | null;
  categorySlug: string; categoryName: string;
  performanceMetrics: Record<string, unknown> | null;
  pricingInfo: Record<string, unknown> | null;
  status: string; externalUrl: string | null;
  createdAt: string; updatedAt: string; releaseDate: string | null;
}

interface PlatformItem {
  id: string; type: string; name: string; website: string;
  description: string | null; logoUrl: string | null; modelCount: number;
}

interface ModelsResponse { data: ModelItem[]; total: number; page: number; pageSize: number; totalPages: number; }

const TABS: { key: ViewTab; label: string; icon: React.ReactNode }[] = [
  { key: "models", label: "厂商模型", icon: <Cpu className="h-4 w-4" /> },
  { key: "vendors", label: "厂商列表", icon: <GitCompare className="h-4 w-4" /> },
  { key: "tools", label: "工具平台", icon: <Wrench className="h-4 w-4" /> },
];

export default function HomePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [tab, setTab] = useState<ViewTab>((searchParams.get("tab") as ViewTab) ?? "models");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [viewMode, setViewMode] = useState<"list" | "card">("list");

  const [models, setModels] = useState<ModelsResponse | null>(null);
  const [platforms, setPlatforms] = useState<PlatformItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const isPlatformTab = tab === "vendors" || tab === "tools";
  const platformFilter = tab === "tools" ? "TOOL_PLATFORM" : tab === "vendors" ? "all" : "MODEL_VENDOR";

  const fetchData = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams();
      if (!isPlatformTab) {
        if (category !== "all") params.set("category", category);
        params.set("platformType", "MODEL_VENDOR");
        if (search) params.set("search", search);
        if (sort) params.set("sort", sort);
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));
      }

      if (isPlatformTab) {
        // Only fetch platforms for vendor/tools tabs
        const typeParam = tab === "tools" ? "TOOL_PLATFORM" : "MODEL_VENDOR";
        const res = await fetch(`/api/platforms?type=${typeParam}`);
        if (res.ok) setPlatforms(await res.json());
        setModels(null);
      } else {
        // Models tab
        const [modelsRes, platformsRes] = await Promise.all([
          fetch(`/api/models?${params.toString()}`),
          fetch(`/api/platforms?type=MODEL_VENDOR`),
        ]);
        if (!modelsRes.ok) throw new Error("获取模型失败");
        setModels(await modelsRes.json());
        if (platformsRes.ok) setPlatforms(await platformsRes.json());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误");
    } finally { setLoading(false); }
  }, [category, sort, search, page, pageSize, isPlatformTab, tab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    try { setCompareIds(JSON.parse(localStorage.getItem("compare-models") ?? "[]").map((m: { id: string }) => m.id)); } catch {}
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (tab !== "models") params.set("tab", tab);
    if (category !== "all") params.set("category", category);
    if (sort !== "newest") params.set("sort", sort);
    if (search) params.set("search", search);
    if (page > 1) params.set("page", String(page));
    router.replace(params.toString() ? `?${params.toString()}` : window.location.pathname, { scroll: false });
  }, [tab, category, sort, search, page, router]);

  function handleTabChange(t: ViewTab) { setTab(t); setPage(1); setCategory("all"); setSearch(""); }
  function handleCategoryChange(v: string) { setCategory(v); setPage(1); }
  function handleSortChange(v: string) { setSort(v); setPage(1); }

  function handleCompare(id: string) {
    const stored = localStorage.getItem("compare-models");
    let list: { id: string; name: string }[] = [];
    try { if (stored) list = JSON.parse(stored); } catch { localStorage.removeItem("compare-models"); }
    const model = models?.data.find((m) => m.id === id);
    if (!model) return;
    const idx = list.findIndex((m) => m.id === id);
    if (idx >= 0) list.splice(idx, 1);
    else if (list.length < 5) list.push({ id: model.id, name: model.name });
    else return;
    localStorage.setItem("compare-models", JSON.stringify(list));
    setCompareIds(list.map((m) => m.id));
    window.dispatchEvent(new Event("storage"));
  }

  return (
    <div className="container py-6 space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI模型平台对比</h1>
          <p className="text-muted-foreground text-sm mt-1">对比全球69个AI平台的最新模型价格和性能</p>
        </div>
        <SearchBar />
      </div>

      {/* Main Tabs: Models / Vendors / Tool Platforms */}
      <div className="flex gap-1 border-b pb-0">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => handleTabChange(t.key)}
            className={cn("flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-[1px] transition-colors",
              tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Sub-filters (only for models tab) */}
      {!isPlatformTab && (
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <CategoryTabs value={category} onChange={handleCategoryChange} />
          <div className="flex items-center gap-2">
            <SortSelector value={sort} onChange={handleSortChange} />
            <div className="flex border rounded-md">
              <button onClick={() => setViewMode("list")} className={cn("px-2 py-1.5", viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}><List className="h-4 w-4" /></button>
              <button onClick={() => setViewMode("card")} className={cn("px-2 py-1.5", viewMode === "card" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}><LayoutGrid className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      )}

      {/* View toggle for platform tabs */}
      {isPlatformTab && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {tab === "vendors" ? `共 ${platforms.length} 家模型厂商` : `共 ${platforms.length} 个工具平台`}
          </span>
          <div className="flex border rounded-md">
            <button onClick={() => setViewMode("list")} className={cn("px-2 py-1.5", viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}><List className="h-4 w-4" /></button>
            <button onClick={() => setViewMode("card")} className={cn("px-2 py-1.5", viewMode === "card" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}><LayoutGrid className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSkeleton variant={viewMode === "list" ? "table" : "card"} count={6} />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchData} />
      ) : (
        <div>
          {/* Models Tab */}
          {!isPlatformTab && models && models.data.length === 0 && (
            <EmptyState title="未找到结果" description="请尝试调整筛选条件或搜索关键词。" />
          )}
          {!isPlatformTab && models && models.data.length > 0 && (
            viewMode === "list"
              ? <ModelTable models={models.data} compareIds={compareIds} onCompare={handleCompare} />
              : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {models.data.map((m) => <ModelCard key={m.id} {...m} onCompare={handleCompare} isSelected={compareIds.includes(m.id)} />)}
                </div>
          )}

          {/* Platforms Tab */}
          {isPlatformTab && platforms.length === 0 && (
            <EmptyState title="暂无数据" description="未找到相关平台信息。" />
          )}
          {isPlatformTab && platforms.length > 0 && (
            viewMode === "list"
              ? <PlatformTable platforms={platforms} showType={tab === "vendors"} />
              : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {platforms.map((p) => <CompanyCard key={p.id} {...p} />)}
                </div>
          )}

          {/* Pagination (models tab only) */}
          {!isPlatformTab && models && (
            <div className="flex items-center justify-between pt-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>每页</span>
                <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                  className="border rounded px-2 py-1 text-xs bg-background">
                  {PAGE_SIZE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
                <span>条，共 {models.total} 个模型</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>上一页</Button>
                <span className="text-sm text-muted-foreground">第{models.page}/{models.totalPages}页</span>
                <Button variant="outline" size="sm" disabled={page >= models.totalPages} onClick={() => setPage((p) => p + 1)}>下一页</Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ComparisonBar />
    </div>
  );
}

// ===================== MODEL TABLE =====================
function ModelTable({ models, compareIds, onCompare }: { models: ModelItem[]; compareIds: string[]; onCompare: (id: string) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <Th>模型名称</Th><Th>厂商</Th><Th>支持能力</Th>
            <Th>原币价格</Th>
            <Th>USD价格</Th>
            <Th right>上下文</Th>
            <Th center>质量</Th><Th center>上架</Th><Th center>更新</Th><Th center>操作</Th>
          </tr>
        </thead>
        <tbody>
          {models.map((m) => <ModelRow key={m.id} model={m} sel={compareIds.includes(m.id)} onCompare={onCompare} />)}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, right, center }: { children: React.ReactNode; right?: boolean; center?: boolean }) {
  return <th className={`px-3 py-2.5 font-medium text-muted-foreground whitespace-nowrap text-xs ${right ? "text-right" : center ? "text-center" : "text-left"}`}>{children}</th>;
}

function ModelRow({ model, sel, onCompare }: { model: ModelItem; sel: boolean; onCompare: (id: string) => void }) {
  const p = model.pricingInfo as Record<string, unknown> | null;
  const m = model.performanceMetrics as Record<string, number | undefined> | null;
  const input = p?.inputPerToken as number | undefined;
  const output = p?.outputPerToken as number | undefined;
  const cache = p?.cacheInputPerToken as number | undefined;
  const currency = (p?.currency as string) ?? "USD";
  const ctx = p?.contextWindow as number | undefined;
  const score = m?.quality;
  const caps = getCapabilities(model);
  const rel = model.releaseDate ? new Date(model.releaseDate).toLocaleDateString("zh-CN", { year: "numeric", month: "short", day: "numeric" }) : "—";
  const upd = model.updatedAt ? new Date(model.updatedAt).toLocaleDateString("zh-CN", { month: "short", day: "numeric" }) : "—";

  const sym = currency === "CNY" ? "¥" : "$";
  const usdInput = input != null ? (currency === "CNY" ? input / CNY_RATE : input) : null;
  const usdOutput = output != null ? (currency === "CNY" ? output / CNY_RATE : output) : null;
  const usdCache = cache != null ? (currency === "CNY" ? cache / CNY_RATE : cache) : null;

  return (
    <tr className={cn("border-b hover:bg-muted/30 transition-colors", sel && "bg-primary/5")}>
      <td className="px-3 py-2.5 max-w-[220px]">
        <Link href={`/model/${model.id}`} className="font-medium hover:underline text-sm">{model.name}</Link>
        {model.description && (
          <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5 cursor-help" title={model.description}>{model.description}</p>
        )}
      </td>
      <td className="px-3 py-2.5 text-xs text-muted-foreground whitespace-nowrap">{model.platformName}</td>
      <td className="px-3 py-2.5">
        <div className="flex gap-0.5 flex-wrap max-w-[200px]">
          {caps.map((c) => <Badge key={c} variant="outline" className="text-[10px] px-1 py-0">{c}</Badge>)}
        </div>
      </td>
      <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
        <PriceLine label="缓存" price={cache} sym={sym} />
        <PriceLine label="输入" price={input} sym={sym} />
        <PriceLine label="输出" price={output} sym={sym} />
      </td>
      <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
        <PriceLine label="缓存" price={usdCache} sym="$" />
        <PriceLine label="输入" price={usdInput} sym="$" />
        <PriceLine label="输出" price={usdOutput} sym="$" />
      </td>
      <td className="px-3 py-2.5 text-right text-[11px] whitespace-nowrap">{ctx != null ? `${(ctx / 1000).toFixed(0)}K` : "—"}</td>
      <td className="px-3 py-2.5 text-center">
        {score != null ? <span className={cn("font-semibold text-xs", score >= 9 ? "text-green-600" : score >= 8 ? "text-yellow-600" : "text-muted-foreground")}>{score.toFixed(1)}</span> : "—"}
      </td>
      <td className="px-3 py-2.5 text-center text-[11px] text-muted-foreground whitespace-nowrap">{rel}</td>
      <td className="px-3 py-2.5 text-center text-[11px] text-muted-foreground whitespace-nowrap">{upd}</td>
      <td className="px-3 py-2.5">
        <div className="flex items-center justify-center gap-0.5">
          <Link href={`/model/${model.id}`}><button className="text-[11px] px-1.5 py-1 rounded hover:bg-accent whitespace-nowrap">详情 <ArrowUpRight className="h-3 w-3 inline" /></button></Link>
          <button onClick={() => onCompare(model.id)} className={cn("text-[11px] px-1.5 py-1 rounded hover:bg-accent whitespace-nowrap", sel && "text-green-600 font-medium")}><GitCompare className="h-3 w-3 inline" /> {sel ? "已选" : "对比"}</button>
          {model.externalUrl && <a href={model.externalUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] px-1.5 py-1 rounded hover:bg-accent text-muted-foreground whitespace-nowrap">直达 <ArrowUpRight className="h-3 w-3 inline" /></a>}
        </div>
      </td>
    </tr>
  );
}
function TdM({ children }: { children: React.ReactNode }) { return <td className="px-3 py-2.5 text-right font-mono text-[11px] whitespace-nowrap">{children}</td>; }

function fmtPrice(perToken: number | null | undefined): string {
  if (perToken == null) return "—";
  const val = perToken * 1_000_000;
  const s = val.toFixed(4);
  return s.replace(/\.?0+$/, "");
}

function PriceLine({ label, price, sym }: { label: string; price: number | null | undefined; sym: string }) {
  if (price == null) return <div><span className="text-[10px] text-muted-foreground mr-1">{label}</span>—</div>;
  return <div><span className="text-[10px] text-muted-foreground mr-1">{label}</span>{sym}{fmtPrice(price)}</div>;
}

// ===================== PLATFORM TABLE =====================
function PlatformTable({ platforms, showType }: { platforms: PlatformItem[]; showType: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <Th>名称</Th>{showType && <Th>类型</Th>}<Th center>模型数</Th><Th>简介</Th><Th>官网</Th><Th center>操作</Th>
          </tr>
        </thead>
        <tbody>
          {platforms.map((p) => (
            <tr key={p.id} className="border-b hover:bg-muted/30 transition-colors">
              <td className="px-3 py-2.5">
                <Link href={`/platform/${p.id}`} className="font-medium hover:underline text-sm">{p.name}</Link>
              </td>
              {showType && (
                <td className="px-3 py-2.5">
                  <Badge variant={p.type === "MODEL_VENDOR" ? "default" : "secondary"} className="text-[10px]">{p.type === "MODEL_VENDOR" ? "模型厂商" : "工具平台"}</Badge>
                </td>
              )}
              <td className="px-3 py-2.5 text-center text-sm font-medium">{p.modelCount}</td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-xs line-clamp-2">{p.description ?? "—"}</td>
              <td className="px-3 py-2.5">
                <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-[11px] text-primary hover:underline flex items-center gap-1"><Globe className="h-3 w-3" /> 官网</a>
              </td>
              <td className="px-3 py-2.5 text-center">
                <Link href={`/platform/${p.id}`}><button className="text-[11px] px-2 py-1 rounded hover:bg-accent">详情 <ArrowUpRight className="h-3 w-3 inline" /></button></Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function getCapabilities(model: ModelItem): string[] {
  const tags = new Set<string>();
  const cat = model.categorySlug;
  const p = model.pricingInfo as Record<string, unknown> | null;
  if (cat === "text") tags.add("文本");
  if (cat === "image") tags.add("图像");
  if (cat === "video") tags.add("视频");
  if (cat === "audio") tags.add("音频");
  if (cat === "code") tags.add("代码");
  if (cat === "multimodal") { tags.add("文本"); tags.add("图像"); tags.add("视频"); tags.add("音频"); }
  if (p?.inputPerToken != null || p?.outputPerToken != null) tags.add("文本");
  if (p?.perImage != null) tags.add("图像");
  if (p?.perVideo != null) tags.add("视频");
  if (p?.audioGen != null) tags.add("音频");
  const n = model.name.toLowerCase(); const d = (model.description ?? "").toLowerCase();
  if (n.includes("code") || n.includes("coder") || d.includes("代码") || d.includes("编程")) tags.add("代码");
  if (d.includes("多模态") || d.includes("全模态") || d.includes("视觉")) { tags.add("图像"); tags.add("文本"); }
  if (d.includes("视频")) tags.add("视频");
  if (d.includes("语音") || d.includes("音频") || d.includes("音乐") || d.includes("tts")) tags.add("音频");
  return Array.from(tags);
}

import { ModelCard } from "@/components/ModelCard";
import { CompanyCard } from "@/components/CompanyCard";
