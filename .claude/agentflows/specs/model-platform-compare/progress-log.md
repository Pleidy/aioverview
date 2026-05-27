## Progress Log

### Step 1: Initialize monorepo and Next.js app — DONE
- File: `package.json` (created)
- File: `pnpm-workspace.yaml` (created)
- File: `tsconfig.base.json` (created)
- File: `tsconfig.json` (created)
- File: `next.config.ts` (created)
- File: `tailwind.config.ts` (created)
- File: `postcss.config.js` (created)
- File: `src/app/globals.css` (created)
- Completed: 2026-05-22
- Notes: Created monorepo root with pnpm workspaces, Next.js 14 with App Router, TypeScript, Tailwind CSS. Path alias @/ points to src/.

### Step 2: Install and configure shadcn/ui — DONE
- File: `components.json` (created)
- File: `src/lib/utils.ts` (created)
- File: `src/components/ui/button.tsx` (created)
- File: `src/components/ui/card.tsx` (created)
- File: `src/components/ui/badge.tsx` (created)
- File: `src/components/ui/tabs.tsx` (created)
- File: `src/components/ui/skeleton.tsx` (created)
- File: `src/components/ui/input.tsx` (created)
- File: `src/components/ui/select.tsx` (created)
- File: `src/components/ui/table.tsx` (created)
- File: `src/components/ui/tooltip.tsx` (created)
- Completed: 2026-05-22
- Notes: Configured shadcn/ui with default style. Created all base UI components (button, card, badge, tabs, skeleton, input, select, table, tooltip).

### Step 3: Set up Prisma with MySQL — DONE
- File: `prisma/schema.prisma` (created)
- File: `prisma/seed.ts` (created)
- File: `src/lib/prisma.ts` (created)
- File: `.env.example` (created)
- Completed: 2026-05-22
- Notes: Complete Prisma schema with 7 models (Platform, Category, Model, SubscriptionPlan, ModelPlanMapping, PriceSnapshot, DailyLog). Seed data with 8 platforms, 20 models, 18 subscription plans. Singleton Prisma client.

### Step 4: Set up Redis client and cache utilities — DONE
- File: `src/lib/redis.ts` (created)
- File: `src/lib/cache.ts` (created)
- File: `src/lib/constants.ts` (created)
- Completed: 2026-05-22
- Notes: Redis client with graceful fallback when unavailable. Cache utilities (get/set/del/delPattern) with typed key builder. Constants for cache TTLs, category slugs, sort options.

### Step 5: Set up basic app layout and root loading/error boundaries — DONE
- File: `src/app/layout.tsx` (created)
- File: `src/app/loading.tsx` (created)
- File: `src/app/error.tsx` (created)
- File: `src/app/not-found.tsx` (created)
- File: `src/types/index.ts` (created)
- Completed: 2026-05-22
- Notes: Root layout with Inter font, sticky header, footer. Loading skeleton for homepage. Error boundary with retry. 404 page. Shared TypeScript interfaces for API and components.

### Step 6-13: API Layer — DONE
- File: `src/lib/api-utils.ts` (created)
- File: `src/app/api/categories/route.ts` (created)
- File: `src/app/api/models/route.ts` (created)
- File: `src/app/api/models/[id]/route.ts` (created)
- File: `src/app/api/models/[id]/plans/route.ts` (created)
- File: `src/app/api/models/[id]/history/route.ts` (created)
- File: `src/app/api/platforms/route.ts` (created)
- File: `src/app/api/platforms/[id]/route.ts` (created)
- File: `src/app/api/platforms/[id]/plans/route.ts` (created)
- File: `src/app/api/search/suggest/route.ts` (created)
- File: `src/app/api/compare/route.ts` (created)
- File: `src/app/api/logs/route.ts` (created)
- File: `src/app/api/logs/[date]/route.ts` (created)
- Completed: 2026-05-22
- Notes: All 13 API endpoints implemented with cache-first pattern. Categories, models (list/detail/plans/history), platforms (list/detail/plans), search suggest, compare, daily logs.

### Step 14-18: Shared Frontend Components — DONE
- File: `src/components/EmptyState.tsx` (created)
- File: `src/components/ErrorMessage.tsx` (created)
- File: `src/components/LoadingSkeleton.tsx` (created)
- File: `src/components/CategoryTabs.tsx` (created)
- File: `src/components/SortSelector.tsx` (created)
- File: `src/components/SearchBar.tsx` (created)
- File: `src/components/ModelCard.tsx` (created)
- File: `src/components/CompanyCard.tsx` (created)
- File: `src/components/ComparisonBar.tsx` (created)
- Completed: 2026-05-22
- Notes: 9 reusable components built. SearchBar with debounced autocomplete. ComparisonBar with localStorage persistence. ModelCard/CompanyCard with full interaction support.

### Step 19-24: Web Frontend Pages — DONE
- File: `src/app/page.tsx` (created)
- File: `src/app/model/[id]/page.tsx` (created)
- File: `src/app/model/[id]/loading.tsx` (created)
- File: `src/app/platform/[id]/page.tsx` (created)
- File: `src/app/compare/page.tsx` (created)
- File: `src/app/compare/loading.tsx` (created)
- File: `src/app/history/[modelId]/page.tsx` (created)
- File: `src/app/logs/page.tsx` (created)
- Completed: 2026-05-22
- Notes: 6 pages built. Homepage with filters/sort/pagination. Model detail with pricing/performance/plans. Platform detail with tabs. Compare with diff table and remove. History with recharts line chart. Daily logs with date grouping and filter.

### Step 25-26: Taro Mini Program — DONE
- File: `mini-program/package.json` (created)
- File: `mini-program/tsconfig.json` (created)
- File: `mini-program/project.config.json` (created)
- File: `mini-program/config/index.ts` (created)
- File: `mini-program/config/dev.ts` (created)
- File: `mini-program/src/app.ts` (created)
- File: `mini-program/src/app.config.ts` (created)
- File: `mini-program/src/app.scss` (created)
- File: `mini-program/src/services/api.ts` (created)
- File: `mini-program/src/components/ModelCard/index.tsx` + scss (created)
- File: `mini-program/src/components/SearchBar/index.tsx` + scss (created)
- File: `mini-program/src/components/CategoryTabs/index.tsx` + scss (created)
- File: `mini-program/src/components/ComparisonBar/index.tsx` + scss (created)
- File: `mini-program/src/components/EmptyState/index.tsx` + scss (created)
- File: `mini-program/src/pages/index/index.tsx` + scss (created)
- File: `mini-program/src/pages/model-detail/index.tsx` + scss (created)
- File: `mini-program/src/pages/platform-detail/index.tsx` + scss (created)
- File: `mini-program/src/pages/compare/index.tsx` + scss (created)
- File: `mini-program/src/pages/history/index.tsx` + scss (created)
- File: `mini-program/src/pages/logs/index.tsx` + scss (created)
- Completed: 2026-05-22
- Notes: Taro project scaffold with WeChat platform config. API service module. 6 pages and 5 shared components with SCSS styles. All pages mirror web frontend with loading/error/empty states.

### Step 27-31: Data Collection System — DONE
- File: `collector/package.json` (created)
- File: `collector/tsconfig.json` (created)
- File: `collector/Dockerfile` (created)
- File: `collector/.env.example` (created)
- File: `collector/src/index.ts` (created)
- File: `collector/src/scheduler.ts` (created)
- File: `collector/src/queue.ts` (created)
- File: `collector/src/worker.ts` (created)
- File: `collector/src/scrapers/base.ts` (created)
- File: `collector/src/scrapers/registry.ts` (created)
- File: `collector/src/scrapers/_template.ts` (created)
- File: `collector/src/parser.ts` (created)
- File: `collector/src/storage.ts` (created)
- File: `collector/src/cache-warmer.ts` (created)
- File: `collector/src/scrapers/openai.ts` (created)
- File: `collector/src/scrapers/anthropic.ts` (created)
- File: `collector/src/scrapers/google.ts` (created)
- File: `collector/src/scrapers/stability.ts` (created)
- Completed: 2026-05-22
- Notes: BullMQ queue + worker with Redis. Cron scheduler. Base scraper with Playwright/Cheerio support. Storage module with Prisma upsert. Cache warmer for Redis invalidation. 4 platform scrapers (OpenAI, Anthropic, Google, Stability).

### Step 32-33: Documentation and Finalize — DONE
- File: `docs/deployment.md` (created)
- File: `docs/data-collection.md` (created)
- Completed: 2026-05-22
- Notes: Deployment guide for Vercel + collector. Data collection guide with scraper template and testing instructions.

### Repair Round 1 — DONE
- Completed: 2026-05-22
- Issues from review report (`_agent/review-reports/task02-review.md`) fixed:
  1. `package.json:13` — Changed `@radix-ui/react-tabs` from `^1.2.0` to `^1.1.0` (version `1.2.0` does not exist in npm registry).
  2. `src/app/api/models/route.ts` — Implemented actual column-based sorting: `price` now sorts by `minPrice ASC`, `performance` by `performanceScore DESC`, `newest` by `createdAt DESC`, `comprehensive` by `performanceScore DESC`.
  3. `prisma/schema.prisma` + `prisma/seed.ts` — Added `minPrice` (Decimal) and `performanceScore` (Decimal) columns to the Model schema. Updated seed data to populate these for all 20 models. Added indexes on both columns.
  4. `src/app/page.loading.tsx` — Created dedicated homepage loading skeleton as specified in plan Step 19, with placeholder skeletons for header, filters, tabs, and card grid.
  5. `src/app/page.tsx` — Added `useEffect` to sync category/sort/platformType/search/page state to URL search params via `router.replace`, making page state shareable/bookmarkable.
  6. `prisma/schema.prisma` + `collector/src/storage.ts` — Added `@@unique([platformId, name])` constraint to SubscriptionPlan. Changed storage.ts upsert to use the compound unique key (`platformId_name`) instead of a synthetic ID `${platformId}-${name}`, avoiding issues with special characters in plan names.
  7. `collector/Dockerfile` — Added `RUN npm install -g pnpm` before the first `pnpm` command, since `node:22-slim` does not include pnpm.
  8. `package.json` + `vitest.config.ts` + `src/lib/__tests__/api-utils.test.ts` — Added `vitest` as devDependency, `test` and `test:watch` scripts, vitest config with `@/` path alias, and a basic test suite for `api-utils.ts` covering `ok`, `error`, and `parseNumberParam`.
