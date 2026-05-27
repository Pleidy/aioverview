import cron from "node-cron";
import { collectionQueue } from "./queue";
import { scraperRegistry } from "./scrapers/registry";

const SCHEDULE = process.env.COLLECTION_SCHEDULE || "0 3 * * *";

export function startScheduler() {
  console.log(`[scheduler] Starting with cron: "${SCHEDULE}"`);

  cron.schedule(SCHEDULE, async () => {
    console.log("[scheduler] Triggering daily collection run");
    await enqueueAllPlatforms();
  });

  console.log("[scheduler] Scheduler started");
}

export async function enqueueAllPlatforms(): Promise<void> {
  const platforms = scraperRegistry.getAllPlatformKeys();

  if (platforms.length === 0) {
    console.warn("[scheduler] No platforms registered in scraper registry");
    return;
  }

  console.log(`[scheduler] Enqueuing ${platforms.length} platform collection jobs`);

  const jobs = platforms.map((platformKey) => ({
    name: platformKey,
    data: {
      platformKey,
      platformId: `plat-${platformKey}`, // Matches seed data IDs
    },
  }));

  await collectionQueue.addBulk(jobs);
  console.log(`[scheduler] Enqueued ${jobs.length} jobs`);
}
