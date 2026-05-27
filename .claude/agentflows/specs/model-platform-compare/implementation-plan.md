# Implementation Plan: AI Model Platform Compare

## Legend

- All files are **create** unless specified otherwise (greenfield project)
- Complexity: straightforward (1-2 files, well-known pattern) / moderate (3-5 files, some new patterns) / complex (5+ files, novel or interconnected logic)
- Dependencies reference step numbers

---

## Phase 1: Project Scaffold

### Step 1: Initialize monorepo and Next.js app
- File: `package.json` (create — root workspace)
- File: `pnpm-workspace.yaml` (create)
- File: `tsconfig.base.json` (create)
- File: `next.config.ts` (create)
- File: `tailwind.config.ts` (create)
- File: `postcss.config.js` (create)
- File: `src/app/globals.css` (create — Tailwind directives)
- Scope: Set up pnpm workspace root, initialize Next.js with App Router + TypeScript + Tailwind CSS. Configure path aliases (`@/` → `src/`).
- Dependencies: none
- Complexity: straightforward

### Step 2: Install and configure shadcn/ui
- File: `components.json` (create — shadcn config)
- File: `src/lib/utils.ts` (create — cn() utility)
- File: `src/components/ui/button.tsx` (create)
- File: `src/components/ui/card.tsx` (create)
- File: `src/components/ui/badge.tsx` (create)
- File: `src/components/ui/tabs.tsx` (create)
- File: `src/components/ui/skeleton.tsx` (create)
- File: `src/components/ui/input.tsx` (create)
- File: `src/components/ui/select.tsx` (create)
- File: `src/components/ui/table.tsx` (create)
- File: `src/components/ui/tooltip.tsx` (create)
- Scope: Initialize shadcn/ui with default style. Generate base UI components needed by the app.
- Dependencies: Step 1
- Complexity: straightforward

### Step 3: Set up Prisma with MySQL
- File: `prisma/schema.prisma` (create — full schema with all models)
- File: `prisma/seed.ts` (create — seed script with sample data)
- File: `src/lib/prisma.ts` (create — singleton Prisma client)
- File: `.env.example` (create — DATABASE_URL, REDIS_URL, etc.)
- Scope: Define complete Prisma schema (Platform, Category, Model, SubscriptionPlan, ModelPlanMapping, PriceSnapshot, DailyLog). Create seed data with 5-10 sample platforms, 20-30 models across all categories, subscription plans. Configure Prisma client singleton.
- Dependencies: Step 1
- Complexity: moderate (schema is interconnected; seed data requires realistic AI platform data)

### Step 4: Set up Redis client and cache utilities
- File: `src/lib/redis.ts` (create — Redis client singleton, connection error handling)
- File: `src/lib/cache.ts` (create — `cacheGet`, `cacheSet`, `cacheDel`, `buildCacheKey` helpers)
- File: `src/lib/constants.ts` (create — cache TTLs, category slugs, sort options enum)
- Scope: Redis client with graceful fallback (if Redis unavailable, skip cache). Cache utility functions with typed key builders. Constants for cache TTLs (homepage=300s, detail=600s, search=60s).
- Dependencies: Step 1, Step 3
- Complexity: straightforward

### Step 5: Set up basic app layout and root loading/error boundaries
- File: `src/app/layout.tsx` (create — root layout with metadata, fonts, providers)
- File: `src/app/loading.tsx` (create — root loading skeleton)
- File: `src/app/error.tsx` (create — root error boundary with retry button)
- File: `src/app/not-found.tsx` (create — 404 page)
- File: `src/types/index.ts` (create — shared TypeScript interfaces)
- Scope: App layout with Inter font, shadcn ThemeProvider, metadata for SEO. Loading skeleton matching homepage layout. Error boundary with retry and "last updated" fallback.
- Dependencies: Step 2
- Complexity: straightforward

---

## Phase 2: API Layer

### Step 6: Implement categories API
- File: `src/app/api/categories/route.ts` (create)
- Scope: GET endpoint returning all categories ordered by sortOrder. Cached with Redis (TTL=600s). Error handling for DB failures.
- Dependencies: Step 3, Step 4
- Complexity: straightforward

### Step 7: Implement models list/search API
- File: `src/app/api/models/route.ts` (create)
- File: `src/lib/api-utils.ts` (create — `ok`, `error`, `paginate` helpers)
- Scope: GET endpoint with query params: `category`, `platformType`, `search`, `sort` (comprehensive/price/performance/newest), `page`, `pageSize`. Build Prisma query with filters + ordering. Cached per unique query combination. Search uses Prisma `contains` on name+description.
- Dependencies: Step 3, Step 4, Step 6
- Complexity: moderate (multiple filter combinations, sort logic, pagination)

### Step 8: Implement model detail API
- File: `src/app/api/models/[id]/route.ts` (create)
- File: `src/app/api/models/[id]/plans/route.ts` (create)
- Scope: GET `/api/models/[id]` — full model with platform and category included. GET `/api/models/[id]/plans` — cross-platform subscription plans containing this model (joins through ModelPlanMapping).
- Dependencies: Step 3, Step 4, Step 7
- Complexity: moderate (plan join query across platforms)

### Step 9: Implement platforms API
- File: `src/app/api/platforms/route.ts` (create)
- File: `src/app/api/platforms/[id]/route.ts` (create)
- File: `src/app/api/platforms/[id]/plans/route.ts` (create)
- Scope: GET platforms list with optional `type` filter. GET single platform with its models. GET platform's subscription plans.
- Dependencies: Step 3, Step 4
- Complexity: straightforward

### Step 10: Implement search suggest API
- File: `src/app/api/search/suggest/route.ts` (create)
- Scope: GET with `q` param. Returns top 8 matching model names + platform names. Cached with short TTL (60s). Debounce expected on client side.
- Dependencies: Step 3, Step 4
- Complexity: straightforward

### Step 11: Implement compare API
- File: `src/app/api/compare/route.ts` (create)
- Scope: GET with `ids` (comma-separated model IDs). Returns full model data for each ID including subscription plans. Validates max 5 models. Single Redis key per ID combination.
- Dependencies: Step 3, Step 4, Step 8
- Complexity: moderate (multi-model data assembly)

### Step 12: Implement history API
- File: `src/app/api/models/[id]/history/route.ts` (create)
- Scope: GET with `from`, `to` date params. Returns PriceSnapshot records in date range. If no Redis cache, query MySQL.
- Dependencies: Step 3, Step 4
- Complexity: straightforward

### Step 13: Implement daily logs API
- File: `src/app/api/logs/route.ts` (create)
- File: `src/app/api/logs/[date]/route.ts` (create)
- Scope: GET `/api/logs` — paginated logs grouped by date, in reverse chronological order. GET `/api/logs/[date]` — model list snapshot for a specific historical date.
- Dependencies: Step 3, Step 4
- Complexity: straightforward

---

## Phase 3: Web Frontend — Shared Components

### Step 14: Create EmptyState and ErrorMessage components
- File: `src/components/EmptyState.tsx` (create)
- File: `src/components/ErrorMessage.tsx` (create)
- File: `src/components/LoadingSkeleton.tsx` (create)
- Scope: Reusable empty state with icon + message + optional action button. Error message with retry callback. Loading skeletons for card grid, detail page, table.
- Dependencies: Step 5
- Complexity: straightforward

### Step 15: Create CategoryTabs and SortSelector components
- File: `src/components/CategoryTabs.tsx` (create)
- File: `src/components/SortSelector.tsx` (create)
- Scope: Horizontal tab bar for 6 categories (text/image/video/audio/code/multimodal). Sort dropdown/segments for 4 sort modes. Both accept `value` + `onChange` props. Active state styling.
- Dependencies: Step 14
- Complexity: straightforward

### Step 16: Create SearchBar component
- File: `src/components/SearchBar.tsx` (create)
- Scope: Input with search icon. Debounced (200ms) API call to `/api/search/suggest`. Dropdown suggestion list with keyboard navigation. Click or Enter navigates to model detail or platform detail.
- Dependencies: Step 10, Step 14
- Complexity: moderate (debounce, keyboard navigation, API integration)

### Step 17: Create ModelCard and CompanyCard components
- File: `src/components/ModelCard.tsx` (create)
- File: `src/components/CompanyCard.tsx` (create)
- Scope: ModelCard — name, category badge, platform name, price summary (lowest price label), performance score bar, "Jump to Use" and "Add to Compare" buttons. CompanyCard — logo, name, type badge, model count summary, "View Details" action.
- Dependencies: Step 14
- Complexity: straightforward

### Step 18: Create ComparisonBar component
- File: `src/components/ComparisonBar.tsx` (create)
- Scope: Sticky bottom bar showing selected model chips. "Compare" button (disabled when < 2, active when 2-5 models). Remove chip button. Persists selection across page navigation via localStorage or URL params.
- Dependencies: Step 17
- Complexity: moderate (state persistence across pages)

---

## Phase 4: Web Frontend — Pages

### Step 19: Build homepage
- File: `src/app/page.tsx` (create)
- File: `src/app/page.loading.tsx` (create)
- Scope: Homepage with: SearchBar at top, CategoryTabs + SortSelector + platformType toggle (model vendors / tool platforms), ModelCard grid, CompanyCard grid (when tool platform tab active), ComparisonBar sticky at bottom. Server component fetches initial data, client components handle filter/sort changes. "Load more" or pagination. Empty state per category.
- Dependencies: Step 7, Step 9, Step 15, Step 16, Step 17, Step 18
- Complexity: complex (multiple interactive filters, two data types, two list styles)

### Step 20: Build model detail page
- File: `src/app/model/[id]/page.tsx` (create)
- File: `src/app/model/[id]/loading.tsx` (create)
- Scope: Model name, category badge, platform link. Performance metrics table. Pricing info display. "Available Subscription Plans" cross-platform table (from `/api/models/[id]/plans`). "View History" link. "Jump to Use" external link button. "Add to Compare" button.
- Dependencies: Step 8, Step 14
- Complexity: moderate (data assembly from multiple API calls, subscription plan cross-platform display)

### Step 21: Build platform detail page
- File: `src/app/platform/[id]/page.tsx` (create)
- Scope: Platform logo, name, description, website link. Tab switcher: "Models" (grid of ModelCards) / "Subscription Plans" (SubscriptionTable). Each plan row shows price + included models.
- Dependencies: Step 9, Step 14, Step 17
- Complexity: moderate

### Step 22: Build compare page
- File: `src/app/compare/page.tsx` (create)
- File: `src/app/compare/loading.tsx` (create)
- Scope: Reads `ids` from URL query params. Fetches compare data. ComparisonTable with horizontal layout: first column = metric name, subsequent columns = models. Rows: category, platform, pricing (per-unit, monthly, yearly), performance metrics, subscription plans. Visual diff highlighting (best value cell highlighted green, worst highlighted red). "Remove from compare" per column. "Back to list" link.
- Dependencies: Step 11, Step 14
- Complexity: complex (responsive comparison table, diff highlighting, dynamic columns)

### Step 23: Build history page
- File: `src/app/history/[modelId]/page.tsx` (create)
- Scope: Date range picker (default: last 30 days). PriceChart component (line chart showing price over time). Change markers: price increase (red arrow), price decrease (green arrow), deprecation (gray strikethrough). Data table below chart showing daily snapshots.
- Dependencies: Step 12, Step 14
- Complexity: moderate (chart rendering, date range selection, change markers)

### Step 24: Build daily logs page
- File: `src/app/logs/page.tsx` (create)
- Scope: DailyLogTimeline — date headers, grouped log entries. Each entry: type badge (new/deprecated/price change/metrics update), entity name (linked to model/platform detail), description text. Pagination/load more. Filter by log type.
- Dependencies: Step 13, Step 14
- Complexity: straightforward

---

## Phase 5: Mini Program (Taro)

### Step 25: Initialize Taro project
- File: `mini-program/package.json` (create)
- File: `mini-program/tsconfig.json` (create)
- File: `mini-program/project.config.json` (create)
- File: `mini-program/config/index.ts` (create)
- File: `mini-program/config/dev.ts` (create)
- File: `mini-program/src/app.ts` (create)
- File: `mini-program/src/app.config.ts` (create)
- File: `mini-program/src/app.scss` (create)
- File: `mini-program/src/services/api.ts` (create)
- Scope: Initialize Taro project with TypeScript. Configure to use WeChat platform. API service module with HTTP client pointing at the Next.js API base URL. Define page routes in app.config.
- Dependencies: none (independent scaffold)
- Complexity: straightforward

### Step 26: Build mini program pages (all six)
- File: `mini-program/src/pages/index/index.tsx` (create)
- File: `mini-program/src/pages/index/index.scss` (create)
- File: `mini-program/src/pages/model-detail/index.tsx` (create)
- File: `mini-program/src/pages/model-detail/index.scss` (create)
- File: `mini-program/src/pages/platform-detail/index.tsx` (create)
- File: `mini-program/src/pages/platform-detail/index.scss` (create)
- File: `mini-program/src/pages/compare/index.tsx` (create)
- File: `mini-program/src/pages/compare/index.scss` (create)
- File: `mini-program/src/pages/history/index.tsx` (create)
- File: `mini-program/src/pages/history/index.scss` (create)
- File: `mini-program/src/pages/logs/index.tsx` (create)
- File: `mini-program/src/pages/logs/index.scss` (create)
- File: `mini-program/src/components/ModelCard/index.tsx` (create)
- File: `mini-program/src/components/SearchBar/index.tsx` (create)
- File: `mini-program/src/components/CategoryTabs/index.tsx` (create)
- File: `mini-program/src/components/ComparisonBar/index.tsx` (create)
- File: `mini-program/src/components/EmptyState/index.tsx` (create)
- Scope: Six pages mirroring Web frontend, using Taro components. Each page: API fetch on mount, render with Taro UI, loading/error/empty states. Components: ModelCard, SearchBar, CategoryTabs, ComparisonBar, EmptyState. Styles with SCSS.
- Dependencies: Step 25
- Complexity: moderate (Taro-specific patterns, mobile optimization)

---

## Phase 6: Data Collection System

### Step 27: Scaffold collector service
- File: `collector/package.json` (create)
- File: `collector/tsconfig.json` (create)
- File: `collector/Dockerfile` (create)
- File: `collector/.env.example` (create)
- Scope: Node.js TypeScript project with dependencies: bullmq, playwright, cheerio, prisma-client, ioredis. Dockerfile with Chromium for Playwright. Use shared Prisma client via workspace reference.
- Dependencies: Step 3 (shared Prisma schema)
- Complexity: straightforward

### Step 28: Implement queue and worker infrastructure
- File: `collector/src/queue.ts` (create — BullMQ queue using Redis)
- File: `collector/src/worker.ts` (create — job processor with concurrency)
- File: `collector/src/scheduler.ts` (create — cron-based daily trigger)
- File: `collector/src/index.ts` (create — entry point, start scheduler + worker)
- Scope: BullMQ queue with Redis connection. Worker with configurable concurrency (5-10 parallel jobs). Scheduler using `node-cron` to enqueue all platforms at configured time. Graceful shutdown handling.
- Dependencies: Step 27
- Complexity: moderate (BullMQ setup, Redis-backed job management, error handling)

### Step 29: Implement base scraper and registry
- File: `collector/src/scrapers/base.ts` (create — abstract Scraper class)
- File: `collector/src/scrapers/registry.ts` (create — platform name → scraper mapping)
- File: `collector/src/scrapers/_template.ts` (create — example scraper template)
- File: `collector/src/parser.ts` (create — data normalization utilities)
- File: `collector/src/storage.ts` (create — Prisma upsert operations)
- Scope: Base scraper with Playwright launch/teardown, page navigation timeout handling, content extraction methods. Registry dict mapping platform keys to scraper classes. Parser for normalizing prices, dates, metrics. Storage module: upsert Model, create PriceSnapshot, create DailyLog entries.
- Dependencies: Step 27, Step 28
- Complexity: complex (robust scraping infrastructure, error handling, data normalization)

### Step 30: Implement cache warmer
- File: `collector/src/cache-warmer.ts` (create)
- Scope: After collection completes, delete Redis cache keys for affected models and the homepage listing. Accepts list of affected model IDs to target specific cache invalidation.
- Dependencies: Step 4, Step 29
- Complexity: straightforward

### Step 31: Implement first batch of platform scrapers (MVP coverage)
- File: `collector/src/scrapers/openai.ts` (create)
- File: `collector/src/scrapers/anthropic.ts` (create)
- File: `collector/src/scrapers/google.ts` (create)
- File: `collector/src/scrapers/stability.ts` (create)
- Scope: Implement scrapers for top platforms: OpenAI (pricing page), Anthropic, Google (Vertex AI / Gemini), Stability AI. Each scraper: navigate to official pricing page (Playwright for SPA, Cheerio for static), extract model list + pricing + performance data, return normalized structure.
- Dependencies: Step 29
- Complexity: complex (each platform has unique page structure; Playwright selectors are fragile)

---

## Phase 7: Integrations and Polish

### Step 32: Create documentation files
- File: `docs/deployment.md` (create)
- File: `docs/data-collection.md` (create)
- Scope: Deployment guide (Vercel + collector service), environment variables reference. Data collection guide: adding a new platform scraper, testing scrapers locally, monitoring collection health.
- Dependencies: Step 1, Step 27
- Complexity: straightforward

### Step 33: End-to-end connectivity check
- No new files. Verify: Prisma migration runs, seed data populates, Redis connects, API routes return data, frontend renders data from API, collector can connect and write to DB.
- Dependencies: All steps above
- Complexity: straightforward

---

## Step Dependency Graph

```
1 (monorepo) ─┬─ 2 (shadcn) ── 5 (layout) ── 14 (base components) ── 15-18 (shared components) ── 19-24 (pages)
              │
              ├─ 3 (prisma) ── 4 (redis/cache) ── 6-13 (API layer) ──┘
              │
              ├─ 25 (taro scaffold) ── 26 (mini program pages)
              │
              └─ 27 (collector scaffold) ── 28 (queue) ── 29 (scrapers) ── 30 (cache warmer) ── 31 (platform scrapers)
```

Steps in each branch can be parallelized within the branch. The three branches (Web, Mini Program, Collector) can be built in parallel once their respective scaffolds are ready.

---

## Migration Note

Prisma migrations must be run after Step 3 and before any API route or collector code runs against the database. The initial migration is `npx prisma migrate dev --name init`.
