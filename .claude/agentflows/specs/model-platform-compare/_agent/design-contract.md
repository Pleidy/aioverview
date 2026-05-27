# Design Contract: AI Model Platform Compare

## Acceptance Criteria

### Architecture
- [ ] Architecture document names all components: Web frontend, API layer, Mini Program, Data Collection, Cache, Database
- [ ] Architecture shows data flow between components (user request path, collection pipeline, cache strategy)
- [ ] Architecture justifies at least 4 key technical decisions with rationale and tradeoffs
- [ ] Architecture identifies at least 5 risks with mitigations
- [ ] Architecture includes concrete file paths in the directory structure
- [ ] Architecture does NOT reference any tech stack not stated in the spec

### Implementation Plan
- [ ] Plan lists every file to be created with its full path
- [ ] Plan specifies change scope per file (create / modify / delete + description)
- [ ] Plan has clear dependency ordering between steps
- [ ] Plan assigns complexity rating to each step (straightforward / moderate / complex)
- [ ] Plan includes all 7 phases: scaffold → API → shared components → web pages → mini program → collector → polish
- [ ] Plan includes the Prisma schema with all 6 entities (Platform, Category, Model, SubscriptionPlan, ModelPlanMapping, PriceSnapshot, DailyLog)

### Design Contract
- [ ] Acceptance criteria are verifiable (binary PASS/FAIL, not subjective)
- [ ] Explicit exclusions are listed with reasons
- [ ] Assumptions are documented with sources

## Acceptance Criteria from Spec (mapped to implementation)

| Spec AC | Verification Method | Plan Step |
|---------|-------------------|-----------|
| Homepage loads ranking list (Web + Mini Program) | Visual check + API returns data | Step 19, Step 26 |
| Homepage FCP ≤ 2s | Lighthouse / Web Vitals | Step 4, Step 5, Step 19 |
| Search suggestions within 200ms | Timing instrumentation | Step 10, Step 16 |
| Search keyword finds relevant model | Functional test | Step 7, Step 10, Step 19 |
| Category Tab switch changes list content | Functional test | Step 7, Step 15, Step 19 |
| Model Vendor / Tool Platform toggle works | Functional test | Step 9, Step 19 |
| Sort switch reorders list correctly | Functional test | Step 7, Step 15, Step 19 |
| Card has "Jump to Use" button with external link | Visual check + link target | Step 17, Step 19 |
| Card has "Add to Compare" button | Visual check + state management | Step 17, Step 18, Step 19 |
| Model detail page shows full info | Functional test | Step 20 |
| Platform detail page shows models + plans | Functional test | Step 21 |
| Model detail shows cross-platform subscription plans | Functional test | Step 8, Step 20 |
| Detail page loads ≤ 1s | Timing instrumentation | Step 4, Step 20 |
| Compare supports ≥ 3 models | Functional test | Step 11, Step 22 |
| Compare page horizontal layout with diff highlighting | Visual check | Step 22 |
| History date selection shows snapshot | Functional test | Step 12, Step 23 |
| History data available for 30+ days back | Functional test with seed data | Step 3, Step 12, Step 23 |
| History marks changes (up/down/new/deprecated) | Visual check | Step 23 |
| Daily update log generated per collection run | Functional test | Step 13, Step 29 |
| Logs show date-ordered entries | Functional test | Step 13, Step 24 |
| Log entries link to model/platform | Functional test | Step 24 |
| Daily auto-collection without manual trigger | Integration test | Step 28, Step 29 |
| Collection failure: page still accessible with stale data | Integration test | Step 4 (cache fallback), Step 29 |
| New platforms auto-discoverable | Design review | Step 29 (registry pattern) |
| Empty state shown when no search results | Visual check | Step 14, Step 19 |
| Error state with retry on API failure | Visual check + functional test | Step 14, Step 19 |
| Empty state per category with no models | Visual check | Step 14, Step 19 |

## Explicit Exclusions

1. **We will NOT implement proxy/broker for model API calls.**
   - Reason: Spec non-goal #3 — no API proxy/gateway, pure information aggregation.

2. **We will NOT implement payment or transaction functionality.**
   - Reason: Spec non-goal #6 — pure information display tool.

3. **We will NOT implement user accounts or authentication.**
   - Reason: Not mentioned in spec. All features are anonymous/public browsing. If subscription plan comparison required personalization, that would exceed spec scope.

4. **We will NOT implement community features (reviews, ratings, comments).**
   - Reason: Spec non-goal #4 — v1 avoids UGC.

5. **We will NOT support IE, legacy Edge, or any browser older than 2 major versions.**
   - Reason: Spec constraint — modern browsers only.

6. **We will NOT implement real-time price checking or inventory tracking.**
   - Reason: Spec non-goal #5 — daily updates with up to 24h delay.

7. **We will NOT implement all 95%+ platforms in the first build.**
   - Reason: The plan defines an MVP scope covering major platforms (OpenAI, Anthropic, Google, Stability AI). The 95%+ coverage target is a production milestone, not an initial build requirement.

8. **We will NOT ship the Mini Program on day one.**
   - Reason: The Mini Program depends on WeChat review cycle, which is outside our control. The plan includes Taro code ready for submission, but launch date is not guaranteed.

9. **We will NOT build a dedicated admin dashboard for collection monitoring.**
   - Reason: Not specified. Collection health monitoring will be via logs and error reporting only.

10. **We will NOT implement full-text search with external search engines (Elasticsearch, MeiliSearch).**
    - Reason: Spec does not mention search infrastructure. Prisma `contains` + Redis prefix scan is sufficient for v1.

## Assumptions

| # | Assumption | Source | Impact if Wrong |
|---|-----------|--------|-----------------|
| 1 | All platform pricing data is publicly accessible on official websites without login | Spec § 数据来源 — "仅官方文档/官网定价页" | If some platforms require login, scrapers will need additional auth handling |
| 2 | Daily collection in a single 2-hour window is sufficient for 95%+ platform coverage | Spec § 性能-全量采集 ≤ 2h | If coverage requires more time, we'll need to distribute collection across multiple windows |
| 3 | WeChat Mini Program can call external HTTP APIs (Next.js) without special configuration | Common Taro practice | If WeChat requires HTTPS-only or domain whitelisting, deployment config must be adjusted |
| 4 | The six categories (text/image/video/audio/code/multimodal) partition all AI models | Spec § 验收标准-分类 Tab | If models fall into multiple categories, we'll assign primary category + tags; tagging is not in this spec |
| 5 | Redis is available as a managed service (Upstash, Redis Cloud, or similar) | Spec § 约束 — Redis | If Redis is not available, we fall back to in-memory cache with reduced performance; cache layer is designed with graceful fallback |
| 6 | BullMQ can use the same Redis instance as the application cache | Common deployment pattern | If Redis is not co-located with the collector, latency may increase; queue config can be adjusted to separate instances |
| 7 | The collector runs on a platform with Chromium support (Playwright requirement) | Spec § 约束 — Playwright | If deploying to a platform without browser runtime (e.g., standard Heroku), we'll need a Dockerfile with Chromium or use a browserless service |

## Ambiguities and Open Questions

The following items are unclear in the spec and were resolved by choosing the simplest interpretation. If the intended behavior differs, the implementation should be adjusted.

1. **"综合推荐评分" algorithm**: The spec mentions comprehensive recommendation scoring but does not define how it is calculated. The current plan stores `performanceMetrics` as JSON and sorts by a composite of price + performance. The scoring formula should be defined before implementation begins.

2. **"对比栏" (comparison bar) persistence**: The spec describes a comparison bar on the list page but does not specify whether selections persist across page navigation. The current plan uses localStorage / URL params to persist selections.

3. **Historical data granularity**: The spec says "at least 30 days" but does not specify whether data is per-day, per-hour, or per-change-event. The current plan uses daily snapshots (per PriceSnapshot per day).

4. **"跳转使用" redirect behavior**: The spec says clicking "Jump to Use" should open an external link but does not specify whether it opens in a new tab or current tab. The current plan opens in a new tab with `target="_blank"` and `rel="noopener noreferrer"`.
