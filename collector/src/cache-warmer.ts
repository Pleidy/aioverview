import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const CACHE_PREFIX = "ampc:";

class CacheWarmer {
  private redis: Redis | null = null;

  private async getRedis(): Promise<Redis | null> {
    if (this.redis) return this.redis;

    try {
      this.redis = new Redis(REDIS_URL, {
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });
      await this.redis.connect();
      return this.redis;
    } catch {
      console.warn("[cache-warmer] Redis unavailable, skipping cache invalidation");
      return null;
    }
  }

  /**
   * Warm cache after collection.
   * Deletes cache keys for affected models and aggregate endpoints.
   */
  async warm(affectedModelIds: string[]): Promise<void> {
    const redis = await this.getRedis();
    if (!redis) return;

    try {
      // Delete individual model caches
      for (const modelId of affectedModelIds) {
        await redis.del(`${CACHE_PREFIX}model:${modelId}`);
        await redis.del(`${CACHE_PREFIX}model:${modelId}:plans`);
        await redis.del(`${CACHE_PREFIX}model:${modelId}:history:*`);
      }

      // Delete aggregate caches (homepage, listings)
      const keysToDelete: string[] = [];

      // Scan for model list caches
      const modelKeysStream = redis.scanStream({
        match: `${CACHE_PREFIX}models:*`,
        count: 100,
      });
      for await (const keys of modelKeysStream) {
        keysToDelete.push(...keys);
      }

      // Scan for platform caches
      const platformKeysStream = redis.scanStream({
        match: `${CACHE_PREFIX}platforms:*`,
        count: 100,
      });
      for await (const keys of platformKeysStream) {
        keysToDelete.push(...keys);
      }

      // Also delete categories, compare, logs caches
      keysToDelete.push(
        `${CACHE_PREFIX}categories`,
        `${CACHE_PREFIX}logs:*`
      );

      if (keysToDelete.length > 0) {
        await redis.del(...keysToDelete);
      }

      console.log(`[cache-warmer] Invalidated ${keysToDelete.length} cache keys`);
    } catch (err) {
      console.error("[cache-warmer] Error during cache invalidation:", err);
    }
  }

  async disconnect(): Promise<void> {
    if (this.redis) {
      await this.redis.quit();
      this.redis = null;
    }
  }
}

export const cacheWarmer = new CacheWarmer();
