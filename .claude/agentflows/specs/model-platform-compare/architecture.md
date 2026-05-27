# Architecture Design: AI Model Platform Compare

## 1. System Overview

A dual-frontend (Web + WeChat Mini Program) aggregation tool that collects pricing and performance data from 95%+ AI model platforms daily, and presents it through a unified browsing, comparison, and historical tracking interface.

```
┌─────────────────────────────────────────────────────────┐
│                    Users (Web / Mini Program)            │
└──────────┬──────────────────────────────┬───────────────┘
           │                              │
     ┌─────▼──────┐              ┌───────▼────────┐
     │  Next.js   │              │  Taro Mini     │
     │  Web App   │              │  Program       │
     │ (App Router)│              │                │
     └─────┬──────┘              └───────┬────────┘
           │                              │
           └──────────┬───────────────────┘
                      │ HTTP (same API)
               ┌──────▼───────────────────┐
               │   Next.js API Routes     │
               │   (App Router /api/*)    │
               └──────┬───────────────────┘
                      │
               ┌──────▼───────────────────┐
               │        Redis Cache        │
               │  (Upstash / managed Redis) │
               └──────┬───────────────────┘
                      │
               ┌──────▼───────────────────┐
               │  Prisma ORM + MySQL       │
               └──────────────────────────┘
                      ▲
                      │ (writes)
               ┌──────┴───────────────────┐
               │   Data Collection Worker  │
               │  BullMQ + Playwright +    │
               │  Cheerio (separate service)│
               └──────────────────────────┘
```

## 2. Component Breakdown

### 2.1 Web Frontend (`src/app/` — Next.js App Router)

| Module | Routes | Responsibility |
|--------|--------|----------------|
| Home | `/` | Comprehensive ranking list, category tabs, sort toggle, search bar |
| Model Detail | `/model/[id]` | Full model info: pricing, performance, available subscription plans |
| Platform Detail | `/platform/[id]` | Company page: model list, subscription plan table |
| Compare | `/compare?ids=a,b,c` | Side-by-side model comparison table |
| History | `/history/[modelId]` | Historical price/performance snapshots |
| Daily Logs | `/logs` | Daily update log timeline |

Key shared components (in `src/components/`):
- `ModelCard` — card for ranking lists (score, price summary, category badge, action buttons)
- `CompanyCard` — card for platform/tool companies
- `ComparisonTable` — horizontal scroll table for model comparison
- `SubscriptionTable` — cross-platform subscription plan table
- `PriceChart` — price history line/bar chart
- `SearchBar` — input with autocomplete dropdown
- `CategoryTabs` — horizontal category filter tabs
- `SortSelector` — dropdown or segmented control for sort mode
- `ComparisonBar` — sticky bottom bar showing selected models count
- `DailyLogTimeline` — vertical timeline of daily updates
- `EmptyState` — generic empty/no-results state
- `ErrorBoundary` — error state with retry button

### 2.2 API Layer (`src/app/api/*` — Next.js Route Handlers)

| Endpoint | Method | Responsibility |
|----------|--------|----------------|
| `/api/models` | GET | List/search/filter models with pagination, category, sort |
| `/api/models/[id]` | GET | Single model full detail |
| `/api/models/[id]/plans` | GET | Subscription plans containing this model |
| `/api/models/[id]/history` | GET | Price snapshots for a date range |
| `/api/platforms` | GET | List platforms (model vendors / tool platforms) |
| `/api/platforms/[id]` | GET | Single platform detail with model list |
| `/api/platforms/[id]/plans` | GET | Subscription plans for this platform |
| `/api/categories` | GET | List all categories |
| `/api/search/suggest` | GET | Search autocomplete suggestions |
| `/api/compare` | GET | Comparison data for given model IDs |
| `/api/logs` | GET | Daily logs with date filter and pagination |
| `/api/logs/[date]` | GET | Snapshot data for a specific historical date |

All API routes follow a **cache-first** pattern:
1. Check Redis cache key; if hit → return cached
2. Query Prisma/MySQL
3. Write result to Redis with TTL
4. Return response

### 2.3 Mini Program (`mini-program/` — Taro)

Mirrors the Web frontend pages but optimized for mobile:
- `pages/index/index` — Homepage
- `pages/model-detail/index` — Model detail
- `pages/platform-detail/index` — Platform detail
- `pages/compare/index` — Compare page
- `pages/history/index` — History
- `pages/logs/index` — Daily logs

Uses `services/api.ts` module to call the same Next.js API endpoints.
Does NOT share UI components with the Web frontend (different rendering engines).

### 2.4 Data Collection System (`collector/`)

A standalone Node.js service, separate from the Next.js web server:

| Module | File | Responsibility |
|--------|------|----------------|
| Scheduler | `src/scheduler.ts` | Daily cron trigger, orchestrate collection run |
| Queue | `src/queue.ts` | BullMQ queue instantiation (Redis-backed) |
| Worker | `src/worker.ts` | Process scraper jobs |
| Base Scraper | `src/scrapers/base.ts` | Abstract scraper with Playwright/Cheerio helpers |
| Platform Scrapers | `src/scrapers/*.ts` | One file per platform vendor |
| Discovery | `src/discovery.ts` | Detect new platforms from official sources |
| Storage | `src/storage.ts` | Save scraped data to DB via Prisma, generate DailyLog |
| Cache Warmer | `src/cache-warmer.ts` | Invalidate/refresh Redis cache after collection |

Data flow:
1. Scheduler fires (daily, e.g., 03:00 UTC)
2. Enqueues one job per known platform into BullMQ
3. Workers run scrapers (Playwright for SPA pages, Cheerio for static HTML)
4. Each result goes through a normalizer/parser
5. Storage module: upsert models/plans, create PriceSnapshot + DailyLog
6. Cache warmer: invalidate Redis keys (homepage, model details, etc.)
7. On failure: log error, keep stale data, page shows "last updated: YYYY-MM-DD"

## 3. Data Model (Prisma Schema)

```
Platform
  id            String (PK)
  type          Enum: MODEL_VENDOR | TOOL_PLATFORM
  name          String (unique)
  website       String
  description   Text?
  logoUrl       String?
  createdAt     DateTime
  updatedAt     DateTime

Category
  id            String (PK)
  slug          String (unique)
  name          String
  icon          String?
  sortOrder     Int

Model
  id                String (PK)
  platformId        String (FK → Platform)
  categoryId        String (FK → Category)
  name              String
  description       Text?
  performanceMetrics Json?   (structured: latency, throughput, quality score, etc.)
  pricingInfo       Json?   (current structured pricing: per-token, per-image, etc.)
  externalUrl       String?
  status            Enum: ACTIVE | DEPRECATED
  createdAt         DateTime
  updatedAt         DateTime

  relations:
    platform        Platform
    category        Category
    plans           ModelPlanMapping[]
    priceSnapshots  PriceSnapshot[]

SubscriptionPlan
  id                String (PK)
  platformId        String (FK → Platform)
  name              String
  priceMonthly      Decimal?
  priceYearly       Decimal?
  features          Json?
  externalUrl       String?
  createdAt         DateTime
  updatedAt         DateTime

  relations:
    platform        Platform
    models          ModelPlanMapping[]

ModelPlanMapping
  modelId           String (FK → Model)
  planId            String (FK → SubscriptionPlan)
  createdAt         DateTime

  @@id([modelId, planId])

PriceSnapshot
  id                String (PK)
  modelId           String (FK → Model)
  date              Date
  priceData         Json      (full snapshot of pricingInfo)
  performanceData   Json?     (full snapshot of performanceMetrics)
  availability      Boolean   (true = available on that date)
  source            String    (e.g., "openai-official", "anthropic-official")
  createdAt         DateTime

  @@index([modelId, date])

DailyLog
  id                String (PK)
  date              Date
  type              Enum: NEW_ADDITION | PRICE_CHANGE | METRICS_UPDATE | DEPRECATION
  entityType        Enum: MODEL | PLATFORM
  entityId          String
  description       Text
  createdAt         DateTime

  @@index([date])
  @@index([entityType, entityId])
```

## 4. Key Technical Decisions

### 4.1 Monorepo with pnpm workspaces

**Decision**: Single repository with three workspace packages: `web` (Next.js), `mini-program` (Taro), `collector` (data collection).

**Rationale**:
- Shared Prisma schema and types between web and collector
- Single CI/CD pipeline
- Coordinated versioning
- The spec provides no reason to split into multiple repos

**Tradeoff considered**: Separate repos for each service. Rejected because the Prisma client must be shared between web API and collector, making monorepo significantly simpler.

### 4.2 Cache-first API with Redis

**Decision**: All read API endpoints check Redis before querying MySQL. Write operations (from collector) in Redis cache keys.

**Rationale**:
- Performance targets (FCP ≤ 2s, detail ≤ 1s, search ≤ 200ms) are not achievable with MySQL queries alone, especially under load
- Data is updated only once daily, so stale cache is acceptable within the same day
- Redis can also back BullMQ for the collector, reducing infrastructure surface area

### 4.3 Separate collector service (not Vercel serverless)

**Decision**: Deploy the data collection worker as a separate service (e.g., Railway, Fly.io, or a small VPS), not as Vercel serverless functions.

**Rationale**:
- Spec requires full daily collection within 2 hours — Vercel serverless has 900s (15min) timeout on Pro plan, 60s on Hobby
- Playwright requires a browser runtime (~300MB+) not available in serverless
- BullMQ requires a long-running Node process

**Tradeoff considered**: Vercel Cron + serverless Edge Functions. Rejected due to timeout and browser runtime constraints.

### 4.4 Service layer within Next.js API routes

**Decision**: Keep business logic in the route handler modules (or a thin `lib/services/` layer), not in separate microservices.

**Rationale**:
- The spec does not indicate a need for polyglot services or independent scaling of API vs frontend
- Next.js App Router handles both routing and serving — adding another service layer before the first iteration is premature
- If API load becomes a bottleneck, route handlers can be extracted into a standalone Express/Fastify service without changing the interface

### 4.5 Taro vs Next.js shared components

**Decision**: Do NOT share UI components between Web and Mini Program.

**Rationale**:
- Taro uses a different rendering engine (WeChat native components vs DOM)
- Sharing would require an abstraction layer the spec did not ask for
- API service module (`services/api.ts`) IS shared (plain HTTP calls, no rendering)

## 5. Data Flow Diagrams

### 5.1 User Browsing Flow

```
User → Web/Mini Program
  → Next.js Page (RSC or client)
    → fetch(`/api/models?category=image&sort=price`)
      → API Route: check Redis → miss → query Prisma → write Redis (TTL=300) → response
    → Page renders ModelCard[] + pagination
```

### 5.2 Daily Collection Flow

```
Cron (03:00 UTC)
  → scheduler.ts
    → for each known platform: queue.add(platform.name, { platformId })
    → BullMQ Worker picks up job
      → scraper.ts: launch Playwright | fetch + Cheerio
      → parser: normalize data
      → storage.ts: Prisma upsert Model, create PriceSnapshot, create DailyLog
    → all jobs complete
      → cache-warmer.ts: Redis.del(keyPattern for affected models)
```

### 5.3 Historical Data Access Flow

```
User → /history/[modelId]
  → fetch(`/api/models/[modelId]/history?from=2026-04-22&to=2026-05-22`)
    → API Route: query PriceSnapshot where modelId AND date in range
    → return array of { date, priceData, performanceData, availability }
  → PriceChart component renders line chart
```

## 6. Module Directory Structure

```
/
├── package.json                    # Root: pnpm workspace
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .env.example
│
├── prisma/                         # Shared Prisma schema
│   ├── schema.prisma
│   └── seed.ts
│
├── src/                            # Next.js app (web + API)
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Home
│   │   ├── model/[id]/page.tsx
│   │   ├── platform/[id]/page.tsx
│   │   ├── compare/page.tsx
│   │   ├── history/[modelId]/page.tsx
│   │   ├── logs/page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── api/
│   │       ├── models/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       ├── plans/route.ts
│   │       │       └── history/route.ts
│   │       ├── platforms/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       └── plans/route.ts
│   │       ├── categories/route.ts
│   │       ├── search/suggest/route.ts
│   │       ├── compare/route.ts
│   │       └── logs/
│   │           ├── route.ts
│   │           └── [date]/route.ts
│   ├── components/
│   │   ├── ui/                     # shadcn/ui generated
│   │   ├── ModelCard.tsx
│   │   ├── CompanyCard.tsx
│   │   ├── ComparisonTable.tsx
│   │   ├── SubscriptionTable.tsx
│   │   ├── PriceChart.tsx
│   │   ├── SearchBar.tsx
│   │   ├── CategoryTabs.tsx
│   │   ├── SortSelector.tsx
│   │   ├── ComparisonBar.tsx
│   │   ├── DailyLogTimeline.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── LoadingSkeleton.tsx
│   ├── lib/
│   │   ├── prisma.ts               # Prisma client singleton
│   │   ├── redis.ts                # Redis client
│   │   ├── cache.ts                # Cache utilities (get/set with TTL)
│   │   ├── api-utils.ts            # Common API helpers (error response, pagination)
│   │   └── constants.ts            # Shared constants (categories, sort options)
│   └── types/
│       └── index.ts                # Shared TypeScript types matching Prisma
│
├── collector/                      # Data collection service
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   ├── src/
│   │   ├── index.ts                # Entry point
│   │   ├── scheduler.ts            # Cron scheduler
│   │   ├── queue.ts                # BullMQ queue
│   │   ├── worker.ts               # Job worker
│   │   ├── scrapers/
│   │   │   ├── base.ts             # Abstract scraper
│   │   │   ├── registry.ts         # Platform → scraper mapping
│   │   │   └── _template.ts        # Scraper implementation template
│   │   ├── parser.ts               # Data normalization utilities
│   │   ├── storage.ts              # Prisma write operations
│   │   └── cache-warmer.ts         # Redis cache invalidation
│   └── .env.example
│
├── mini-program/                   # Taro WeChat Mini Program
│   ├── package.json
│   ├── project.config.json
│   ├── tsconfig.json
│   ├── config/
│   │   ├── index.ts
│   │   └── dev.ts
│   └── src/
│       ├── app.ts
│       ├── app.config.ts
│       ├── app.scss
│       ├── pages/
│       │   ├── index/
│       │   │   ├── index.tsx
│       │   │   └── index.scss
│       │   ├── model-detail/
│       │   │   ├── index.tsx
│       │   │   └── index.scss
│       │   ├── platform-detail/
│       │   │   ├── index.tsx
│       │   │   └── index.scss
│       │   ├── compare/
│       │   │   ├── index.tsx
│       │   │   └── index.scss
│       │   ├── history/
│       │   │   ├── index.tsx
│       │   │   └── index.scss
│       │   └── logs/
│       │       ├── index.tsx
│       │       └── index.scss
│       ├── components/
│       │   ├── ModelCard/
│       │   ├── SearchBar/
│       │   ├── CategoryTabs/
│       │   ├── ComparisonBar/
│       │   └── EmptyState/
│       └── services/
│           └── api.ts              # Shared API client
│
└── docs/                           # Non-code documentation (setup, deployment)
    ├── deployment.md
    └── data-collection.md
```

## 7. Risks and Tradeoffs

| Risk | Impact | Mitigation |
|------|--------|------------|
| 95%+ platform coverage is 100+ scrapers, high maintenance | Development time, stale data | Start with top 20 platforms; scraper template + registry make adding systematic |
| Playwright scraping is fragile (selectors change) | Collection failures, stale data | Daily collection means failures detected within 24h; stale data with timestamp is acceptable per spec |
| WeChat Mini Program review | Launch delay | Prepare review materials early; spec does not commit to mini program launch date |
| Redis + MySQL cost at scale | Operational cost | Start with single Redis instance + MySQL on smallest tier; scale up as needed |
| Vercel cold starts for API routes | First-hit latency | Use Redis cache (cold start returns cached, warm) or consider Vercel Pro with zero-duration冷 starts |
| Taro compatibility with complex UI (PriceChart, ComparisonTable) | Mini program feature parity | Render charts server-side as images or use native WeChat chart components; comparison table simpler on mobile |

## 8. Performance Budget Mapping

| Target | Mechanism |
|--------|-----------|
| Homepage FCP ≤ 2s | ISR with Redis cache; skeleton loading state |
| List switch ≤ 300ms | Client-side filter + cached API data |
| Detail page ≤ 1s | ISR + Redis; preload data on card hover |
| Search suggest ≤ 200ms | Redis sorted set with prefix scan; debounced client input |
| Full collection ≤ 2h | Parallel BullMQ workers (one per platform) |
