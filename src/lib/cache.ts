import { redis, ensureRedisConnection } from "@/lib/redis";

const CACHE_PREFIX = "ampc:"; // ai model platform compare

export function buildCacheKey(...parts: string[]): string {
  return `${CACHE_PREFIX}${parts.join(":")}`;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const connected = await ensureRedisConnection();
    if (!connected || !redis) return null;

    const value = await redis.get(key);
    if (!value) return null;

    return JSON.parse(value) as T;
  } catch (err) {
    console.warn(`[cache] Get failed for key "${key}":`, err);
    return null;
  }
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  try {
    const connected = await ensureRedisConnection();
    if (!connected || !redis) return;

    const serialized = JSON.stringify(value);
    await redis.setex(key, ttlSeconds, serialized);
  } catch (err) {
    console.warn(`[cache] Set failed for key "${key}":`, err);
  }
}

export async function cacheDel(key: string): Promise<void> {
  try {
    const connected = await ensureRedisConnection();
    if (!connected || !redis) return;

    await redis.del(key);
  } catch (err) {
    console.warn(`[cache] Del failed for key "${key}":`, err);
  }
}

export async function cacheDelPattern(pattern: string): Promise<void> {
  try {
    const connected = await ensureRedisConnection();
    if (!connected || !redis) return;

    const stream = redis.scanStream({ match: `${CACHE_PREFIX}${pattern}`, count: 100 });
    const keys: string[] = [];

    for await (const result of stream) {
      keys.push(...result);
    }

    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (err) {
    console.warn(`[cache] DelPattern failed for pattern "${pattern}":`, err);
  }
}
