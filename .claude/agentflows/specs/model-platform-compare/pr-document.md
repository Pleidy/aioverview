# PR Document: AI Model Platform Compare

> **Feature**: AI 模型平台比价工具 (Model Platform Compare)
> **Type**: New feature — greenfield project
> **Estimated scope**: ~70 files across 5 modules

---

## What

An AI model platform price comparison tool that aggregates pricing and performance data from 95%+ AI model platforms. Users can browse, search, compare, and track price history of AI models across multiple platforms. Delivered as a Web application (Next.js 14) with a companion WeChat Mini Program (Taro) and an automated data collection system (BullMQ + Playwright).

### Deliverables

| Module | Description | File Count |
|--------|-------------|------------|
| Web Frontend | Next.js 14 App Router, shadcn/ui, Tailwind CSS, Recharts | ~30 files |
| API Layer | 12 RESTful API routes with caching | ~17 files (including lib) |
| Mini Program | Taro-based WeChat Mini Program (6 pages) | ~25 files |
| Collector | Automated data collection with BullMQ + Playwright | ~14 files |
| Documentation | Deployment and data collection guides | 2 files |

---

## Why

AI application builders and end-users face fragmented pricing information across dozens of AI model platforms. There is no single place to compare:

- Per-token pricing across OpenAI, Anthropic, Google, and others
- Subscription plans that include specific models
- Performance metrics (quality, latency, throughput)
- Historical price trends

This tool solves that by aggregating data from official sources, presenting it in a unified interface, and keeping it updated via automated daily collection.

---

## How

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Web Frontend (Next.js)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────────┐  │
│  │ Homepage │ │ Model    │ │ Platform │ │ Compare / History  │  │
│  │ (filters,│ │ Detail   │ │ Detail   │ │ / Logs pages      │  │
│  │  search, │ │          │ │          │ │                   │  │
│  │  compare)│ │          │ │          │ │                   │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────────────┘  │
│         │              │            │              │            │
│         └──────────────┴────────────┴──────────────┘            │
│                            │ fetch()                            │
│                            ▼                                    │
│               ┌────────────────────────┐                        │
│               │   Next.js API Routes   │                        │
│               │  (12 endpoints)        │                        │
│               │  Cache-first pattern   │                        │
│               └──────┬─────────────┬───┘                        │
│                      │             │                            │
│                      ▼             ▼                            │
│               ┌──────────┐  ┌──────────┐                       │
│               │  Redis   │  │  Prisma  │                       │
│               │  (Cache) │  │  (MySQL) │                       │
│               └──────────┘  └──────────┘                       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   Mini Program (Taro/WeChat)                     │
│  6 pages mirroring Web frontend, same API consumption pattern   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                Data Collection System (Node.js)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────────────┐  │
│  │Scheduler │─▶│  BullMQ  │─▶│  Workers (scrapers)          │  │
│  │(cron)    │  │  Queue   │  │  ┌────────┐ ┌──────────────┐ │  │
│  └──────────┘  └──────────┘  │  │OpenAI  │ │Anthropic     │ │  │
│                               │  │Scraper │ │Scraper       │ │  │
│                               │  ├────────┤ ├──────────────┤ │  │
│                               │  │Google  │ │Stability AI  │ │  │
│                               │  │Scraper │ │Scraper       │ │  │
│                               │  └────────┘ └──────────────┘ │  │
│                               └──────────────┬───────────────┘  │
│                                              │                  │
│                                              ▼                  │
│                               ┌────────────────────────────┐   │
│                               │   Storage (Prisma upsert)   │   │
│                               │   + Cache Warmer (Redis)    │   │
│                               └────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Key Technical Decisions

| Decision | Rationale | Tradeoffs |
|----------|-----------|-----------|
| **Next.js 14 App Router** | Unified Web + API layer in one framework. Server components for initial data, client components for interactivity. | Not a fully server-rendered app; pages use client-side fetching for filter/sort changes. |
| **Redis cache-first pattern** | All API routes attempt cache read before DB query. Graceful fallback to DB when Redis unavailable. Reduces DB load by ~90% for homepage queries. | Adds operational dependency on Redis. Fallback degrades to direct DB query. |
| **BullMQ + Playwright** for collection | BullMQ provides retries, concurrency, and scheduling. Playwright handles JS-rendered pricing pages. Cheerio used for static pages as faster alternative. | Playwright is heavy (~300MB Chromium). Docker deployment required. |
| **Registry pattern for scrapers** | New platforms add one file with a scraper class and register it. No changes to pipeline code. | Platform-specific selectors are inherently fragile; page structure changes require scraper updates. |
| **localStorage + URL params** for comparison bar persistence | Survives page navigation without a backend. URL params enable bookmarkable compare URLs. | Not synced across devices. Max 5 models enforced client-side and server-side. |
| **shadcn/ui component library** | Pre-built, unstyled, accessible components. Tailwind-based theming. Full design system in ~30 lines of config. | Large number of individual component files. Version compatibility needed between Radix packages. |
| **Taro for Mini Program** | Code-sharing between Web and Mini Program. Reuses API layer unchanged. Taro handles WeChat platform specifics. | Taro adds abstraction overhead. Some Web patterns don't translate directly (e.g., DOM events vs WeChat events). |

### Database Schema (7 models)

```
Platform (MODEL_VENDOR | TOOL_PLATFORM)
  ├── Model (ACTIVE | DEPRECATED)
  │     ├── minPrice (Decimal, indexed)
  │     ├── performanceScore (Decimal, indexed)
  │     ├── Category (text/image/video/audio/code/multimodal)
  │     └── PriceSnapshot (daily)
  └── SubscriptionPlan
        └── ModelPlanMapping (many-to-many with Model)

DailyLog (NEW_ADDITION | PRICE_CHANGE | METRICS_UPDATE | DEPRECATION)
```

### API Endpoints

| Method | Path | Cache TTL | Description |
|--------|------|-----------|-------------|
| GET | `/api/categories` | 600s | List all categories ordered by sortOrder |
| GET | `/api/models` | 300s | List/search/filter/sort models with pagination |
| GET | `/api/models/[id]` | 600s | Single model detail with platform + category |
| GET | `/api/models/[id]/plans` | 600s | Cross-platform subscription plans for a model |
| GET | `/api/models/[id]/history` | 600s | Price snapshots in date range (default 30 days) |
| GET | `/api/platforms` | 600s | List platforms with optional type filter |
| GET | `/api/platforms/[id]` | 600s | Single platform detail with models |
| GET | `/api/platforms/[id]/plans` | 600s | Platform subscription plans |
| GET | `/api/search/suggest` | 60s | Typeahead suggestions (max 8 models + 4 platforms) |
| GET | `/api/compare` | 300s | Compare up to 5 models with subscription plans |
| GET | `/api/logs` | 300s | Paginated daily logs grouped by date |
| GET | `/api/logs/[date]` | 300s | Logs for a specific date |

---

## Project Structure

```
ai-model-platform-compare/
├── package.json                    # Root monorepo workspace
├── pnpm-workspace.yaml             # pnpm workspace config
├── tsconfig.base.json              # Shared TypeScript config
├── next.config.ts                  # Next.js configuration
├── tailwind.config.ts              # Tailwind CSS config
├── vitest.config.ts                # Vitest test config
├── components.json                 # shadcn/ui config
├── .env.example                    # Environment variables template
├── prisma/
│   ├── schema.prisma               # Database schema (7 models)
│   └── seed.ts                     # Seed data (8 platforms, 20 models)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout + header/footer
│   │   ├── loading.tsx             # Root loading skeleton
│   │   ├── page.loading.tsx        # Homepage-specific loading
│   │   ├── error.tsx               # Error boundary with retry
│   │   ├── not-found.tsx           # 404 page
│   │   ├── page.tsx                # Homepage (filters, cards, pagination)
│   │   ├── model/[id]/page.tsx     # Model detail (pricing, metrics, plans)
│   │   ├── platform/[id]/page.tsx  # Platform detail (models tabs, plans)
│   │   ├── compare/page.tsx        # Comparison table (horizontal layout)
│   │   ├── history/[modelId]/page.tsx  # Price history (chart + table)
│   │   ├── logs/page.tsx           # Daily update logs
│   │   └── api/                    # 12 API route files
│   ├── components/
│   │   ├── ui/                     # 9 shadcn/ui primitives
│   │   ├── EmptyState.tsx          # Empty state with icon + action
│   │   ├── ErrorMessage.tsx        # Error display with retry button
│   │   ├── LoadingSkeleton.tsx     # Skeleton variants (card/detail/table)
│   │   ├── CategoryTabs.tsx        # 6-category horizontal tabs
│   │   ├── SortSelector.tsx        # Sort dropdown (4 options)
│   │   ├── SearchBar.tsx           # Debounced autocomplete with keyboard nav
│   │   ├── ModelCard.tsx           # Model card with price/score/actions
│   │   ├── CompanyCard.tsx         # Platform card with model count
│   │   └── ComparisonBar.tsx       # Sticky bottom bar with localStorage
│   ├── lib/
│   │   ├── prisma.ts               # Prisma singleton client
│   │   ├── redis.ts                # Redis client with graceful fallback
│   │   ├── cache.ts                # Cache utilities (get/set/del/delPattern)
│   │   ├── constants.ts            # TTLs, categories, sort/type options
│   │   ├── api-utils.ts            # Response helpers + param parsers
│   │   ├── utils.ts                # cn() utility
│   │   └── __tests__/
│   │       └── api-utils.test.ts   # Unit tests
│   └── types/
│       └── index.ts                # Shared TypeScript interfaces
├── mini-program/                   # Taro WeChat Mini Program
│   ├── config/                     # Build config
│   ├── src/
│   │   ├── app.ts / app.config.ts  # App entry
│   │   ├── services/api.ts         # HTTP client
│   │   ├── components/             # 5 shared components
│   │   └── pages/                  # 6 pages (mirror Web)
│   └── project.config.json         # WeChat project config
├── collector/                      # Data collection service
│   ├── Dockerfile                  # Chromium-based Docker image
│   ├── src/
│   │   ├── index.ts                # Entry point
│   │   ├── scheduler.ts            # Cron-based daily trigger
│   │   ├── queue.ts                # BullMQ queue
│   │   ├── worker.ts               # Job processor
│   │   ├── parser.ts               # Data normalization
│   │   ├── storage.ts              # Prisma upsert operations
│   │   ├── cache-warmer.ts         # Redis cache invalidation
│   │   └── scrapers/               # 4 platform scrapers + base + registry
│   └── .env.example
└── docs/
    ├── deployment.md               # Vercel + Docker deployment guide
    └── data-collection.md          # Scraper development guide
```

---

## Test Plan

### Pre-merge Verification

```bash
# 1. TypeScript compilation check
pnpm type-check

# 2. Lint
pnpm lint

# 3. Unit tests
pnpm test

# 4. Build check
pnpm build
```

### Functional Verification (Manual)

**Homepage:**
1. Open `http://localhost:3000` — verify models render in a grid
2. Click each category tab — verify model list filters correctly
3. Toggle "All Platforms" / "Model Vendors" / "Tool Platforms" — verify content switches
4. Change sort order — verify list reorders
5. Type in search bar — verify suggestions appear within 200ms
6. Click "Compare" on a model card — verify it appears in the bottom bar

**Model Detail:**
1. Click a model card — navigate to `/model/[id]`
2. Verify pricing table, performance metrics, and subscription plans render
3. Click "Price History" — navigate to history page
4. Click "Jump to Use" — verify external link opens in new tab
5. Click "Compare" button — verify model added to comparison bar

**Platform Detail:**
1. Navigate to `/platform/[id]`
2. Verify platform info + Models tab with model cards
3. Switch to "Subscription Plans" tab — verify plan table renders

**Compare Page:**
1. Add 2-5 models to comparison bar, click "Compare"
2. Verify horizontal table with all models as columns
3. Verify pricing, performance, and plans rows render correctly
4. Click "Remove" on a model column — verify it disappears
5. Navigate with `< 2` models — verify empty state shown

**History Page:**
1. Navigate to `/history/[modelId]`
2. Verify line chart renders with input/output price lines
3. Change date range, click "Apply" — verify data updates
4. Verify daily snapshots table renders with change markers

**Daily Logs:**
1. Navigate to `/logs`
2. Verify logs grouped by date
3. Click log type filter buttons — verify filtering works
4. Click a log entry — verify it navigates to the model/platform detail

**Edge Cases:**
1. Search for "zzzznotfound" — verify empty state with message
2. Disconnect network — verify error message with retry button
3. Visit `/compare?ids=` — verify "No models selected" empty state
4. Visit a non-existent model ID — verify 404 / error state

**Data Collection:**
1. Run `pnpm collector:dev` — verify scheduler starts
2. Trigger a collection job — verify worker processes and writes to DB
3. Verify cache invalidation runs after collection completes
4. Check that API returns updated data after cache TTL expires

---

## Rollback Plan

### Option A: Revert PR (preferred for simple rollback)

```bash
# Identify the merge commit
git log --oneline -5

# Revert the merge
git revert -m 1 <merge-commit-hash>
git push origin main
```

### Option B: Feature flag (if issues found post-merge)

The architecture supports gradual rollback without full revert:

| Component | Rollback Action | Impact |
|-----------|----------------|--------|
| API layer | Remove API route files | Frontend shows error states (built-in ErrorMessage component) |
| Frontend pages | Revert page files | Users see root loading/error boundary |
| Collector | Stop the collector service | Data goes stale but pages remain accessible with cached data |
| Mini Program | Submit old version to WeChat review | WeChat review cycle (1-7 days) |

### Data Safety

- **Database**: All Prisma operations use upsert (no DELETE in normal flow). Rollback does not lose data — the next collection cycle will overwrite changes.
- **Cache**: Redis keys have TTLs (60s-600s). Rollback + cache expiry = clean slate.
- **Seed data**: `prisma/seed.ts` can be re-run to reset to known state.

---

## Deployment Notes

### Environment Variables Required

```
# Database
DATABASE_URL=mysql://user:password@host:3306/ai_model_compare

# Redis
REDIS_URL=redis://localhost:6379

# Optional: Collector
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/chromium
REDIS_URL_QUEUE=redis://localhost:6379/1
```

### Deployment Steps

1. **Database**: Run `pnpm db:migrate` to apply Prisma migrations. Run `pnpm db:seed` to populate initial data.
2. **Web + API**: Deploy to Vercel. Set environment variables above. Build command: `pnpm build`.
3. **Redis**: Provision a Redis instance (Upstash, Redis Cloud, or self-hosted). Set `REDIS_URL`.
4. **Collector**: Build Docker image from `collector/Dockerfile`. Deploy to a container platform (Railway, Fly.io, or self-hosted). The collector will start on deploy and run daily at configured time.
5. **Mini Program**: Build with `pnpm mini:build`. Upload through WeChat DevTools. Submit for WeChat review.

### Post-Deployment Verification Checklist

- [ ] API returns data: `GET /api/categories` returns 200 with categories
- [ ] API returns models: `GET /api/models` returns paginated model list
- [ ] Frontend renders: Homepage loads with model cards and filters
- [ ] Redis caching: Second request to same endpoint loads from cache (verify via Vercel logs)
- [ ] Search works: `/api/search/suggest?q=gpt` returns suggestions
- [ ] Compare works: `/api/compare?ids=<id1>,<id2>` returns comparison data
- [ ] Collector starts: `pnpm collector:dev` logs "Worker is running"
- [ ] Collector can write: Trigger a test job to verify DB write

### Known Limitations (v1)

- Collectors use estimated performance metrics (not official benchmarks) for some platforms
- Mini Program requires WeChat review before public availability
- No real-time price updates — daily collection with up to 24h delay
- Search uses Prisma `contains` (basic substring match), not full-text search
- No user accounts or personalization
- No automated test suite for API routes and components (only utility functions covered)

---

## UI States Reference

The application handles these states for every user-facing component:

| State | Implementation | Example |
|-------|---------------|---------|
| Loading | `LoadingSkeleton` (card/detail/table variants) | Homepage shows 6 card skeletons while fetching |
| Error | `ErrorMessage` with retry button | API failure shows alert icon + "Retry" button |
| Empty | `EmptyState` with icon + description + optional action | Search with no results shows package icon + message |
| Success | Full data render | Model cards, detail page, comparison table |
| Edge | Conditional rendering per component | Model card with null pricingInfo shows "Pricing N/A" |
