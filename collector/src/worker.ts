import { Worker, Job } from "bullmq";
import Redis from "ioredis";
import { scraperRegistry } from "./scrapers/registry";
import { storage } from "./storage";
import { cacheWarmer } from "./cache-warmer";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || "5", 10);

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
});

interface CollectionJobData {
  platformKey: string;
  platformId: string;
}

export const worker = new Worker<CollectionJobData>(
  "platform-collection",
  async (job: Job<CollectionJobData>) => {
    const { platformKey, platformId } = job.data;
    console.log(`[worker] Starting collection for platform: ${platformKey}`);

    const scraper = scraperRegistry.get(platformKey);
    if (!scraper) {
      throw new Error(`No scraper registered for platform: ${platformKey}`);
    }

    try {
      // Run the scraper
      const scrapedData = await scraper.scrape();
      console.log(`[worker] Scraped ${scrapedData.models.length} models from ${platformKey}`);

      // Store in database
      const modelIds = await storage.save(platformId, scrapedData);
      console.log(`[worker] Saved ${modelIds.length} models to database`);

      // Warm cache after successful collection
      await cacheWarmer.warm(modelIds);
      console.log(`[worker] Cache warmed for ${modelIds.length} models`);

      return { modelsScraped: scrapedData.models.length, modelsSaved: modelIds.length };
    } catch (err) {
      console.error(`[worker] Failed to collect ${platformKey}:`, err);
      throw err;
    }
  },
  {
    connection,
    concurrency: CONCURRENCY,
    lockDuration: 300000, // 5 min lock
  }
);

worker.on("completed", (job) => {
  console.log(`[worker] Job ${job.id} completed for ${job.data.platformKey}`);
});

worker.on("failed", (job, err) => {
  console.error(`[worker] Job ${job?.id} failed for ${job?.data.platformKey}:`, err.message);
});

export async function closeWorkerConnection() {
  await connection.quit();
}
