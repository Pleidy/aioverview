# Data Collection Guide

## Overview

The data collection system is a standalone Node.js service that scrapes AI platform pricing pages daily and stores the results in the database.

## Architecture

```
Cron Trigger (default: 03:00 UTC)
  → scheduler.ts: Enqueues jobs for all registered platforms
    → BullMQ Queue (Redis-backed)
      → Worker picks up job
        → Scraper (Playwright or Cheerio)
        → Parser: Normalize data
        → Storage: Prisma upsert
        → Cache Warmer: Invalidate Redis keys
```

## Adding a New Platform Scraper

1. Create a new file in `collector/src/scrapers/{name}.ts`
2. Extend the `BaseScraper` class and implement `scrape()`
3. Register the scraper with the registry: `scraperRegistry.register(new YourScraper())`

### Scraper Template

```typescript
import { BaseScraper, ScrapedData } from "./base";
import { scraperRegistry } from "./registry";

class YourScraper extends BaseScraper {
  protected platformKey = "your-platform";
  protected platformName = "Your Platform";

  async scrape(): Promise<ScrapedData> {
    // Option A: Cheerio for static HTML
    const html = await this.fetchHtml("https://example.com/pricing");
    const $ = this.parseHtml(html);

    // Option B: Playwright for JS-rendered pages
    // const { browser, page } = await this.launchBrowser();
    // await page.goto('https://example.com/pricing');
    // const html = await page.content();
    // await this.closeBrowser(browser);

    return {
      models: [
        {
          name: "Model Name",
          category: "text", // one of: text, image, video, audio, code, multimodal
          description: "Description",
          pricingInfo: { inputPerToken: 0.00001, outputPerToken: 0.00003 },
          performanceMetrics: { quality: 9.0, latency: 1.0 },
        },
      ],
      plans: [
        {
          name: "Plan Name",
          priceMonthly: 20,
          features: { includes: ["Feature 1", "Feature 2"] },
        },
      ],
      modelPlanMappings: [
        { modelName: "Model Name", planName: "Plan Name" },
      ],
    };
  }
}

scraperRegistry.register(new YourScraper());
```

### Scraper Guidelines

- **Pricing**: Express as per-token cost (divide by 1,000,000 if /1M tokens)
- **Categories**: Use one of: `text`, `image`, `video`, `audio`, `code`, `multimodal`
- **Performance**: `quality` is a 0-10 score; `latency` is seconds
- **Error handling**: Scrapers should handle failures gracefully (stale data is better than no data)

## Testing Scrapers Locally

```bash
cd collector
pnpm dev  # Starts scheduler + worker
```

To trigger a manual collection run:

```typescript
// In a quick script or REPL
import { enqueueAllPlatforms } from "./src/scheduler";
await enqueueAllPlatforms();
```

## Monitoring Collection Health

Check the worker logs for:
- Job completion status per platform
- Number of models scraped vs saved
- Cache invalidation counts

Failed jobs automatically retry 3 times with exponential backoff.

## Scheduling

Default collection schedule: daily at 03:00 UTC

Override with the `COLLECTION_SCHEDULE` environment variable (cron format):

```bash
COLLECTION_SCHEDULE="0 4 * * *"  # Daily at 04:00 UTC
```
