import { Redis } from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function getRedisUrl(): string | undefined {
  return process.env.REDIS_URL;
}

function createRedisClient(): Redis | null {
  const url = getRedisUrl();
  if (!url) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[redis] REDIS_URL not set. Cache will be disabled.");
    }
    return null;
  }

  try {
    const client = new Redis(url, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          console.warn("[redis] Max retries reached. Disabling cache.");
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
      enableOfflineQueue: false,
    });

    client.on("error", (err) => {
      console.error("[redis] Connection error:", err.message);
    });

    return client;
  } catch (err) {
    console.error("[redis] Failed to create client:", err);
    return null;
  }
}

export const redis = globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis as Redis | undefined;
}

export async function ensureRedisConnection(): Promise<boolean> {
  if (!redis) return false;
  try {
    if (redis.status !== "ready") {
      await redis.connect();
    }
    return true;
  } catch {
    return false;
  }
}
