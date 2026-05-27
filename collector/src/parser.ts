/**
 * Data normalization utilities for scraper outputs.
 *
 * Handles:
 * - Price normalization (various formats -> per-token cost)
 * - Date normalization
 * - Category inference
 */

export interface NormalizedPricing {
  inputPerToken?: number;
  outputPerToken?: number;
  perImage?: number;
  perVideo?: number;
  flatMonthly?: number;
  [key: string]: unknown;
}

/**
 * Parse a price string like "$0.01 / 1K tokens" into per-token cost.
 */
export function parsePricePerToken(priceStr: string): number | null {
  const cleaned = priceStr.replace(/[$,]/g, "").trim();
  const match = cleaned.match(/^([\d.]+)\s*\/\s*(\d+)\s*[Kk]?\s*tokens?$/);

  if (match) {
    const price = parseFloat(match[1]!);
    const tokens = parseInt(match[2]!, 10);
    if (!isNaN(price) && !isNaN(tokens) && tokens > 0) {
      return price / tokens;
    }
  }

  // Also try simple dollar amounts
  const simpleMatch = priceStr.match(/\$([\d.]+)/);
  if (simpleMatch) {
    return parseFloat(simpleMatch[1]!);
  }

  return null;
}

/**
 * Parse a monthly price string like "$20/month" or "$20/mo"
 */
export function parseMonthlyPrice(priceStr: string): number | null {
  const match = priceStr.match(/\$([\d.]+)/);
  if (match) {
    return parseFloat(match[1]!);
  }
  return null;
}

/**
 * Infer category from model name and description.
 */
export function inferCategory(name: string, description: string): string {
  const lower = `${name} ${description}`.toLowerCase();

  if (/\b(code|programming|developer)\b/.test(lower)) return "code";
  if (/\b(image|vision|visual|dall.e|stable diffusion|midjourney)\b/.test(lower)) return "image";
  if (/\b(video|animation)\b/.test(lower)) return "video";
  if (/\b(audio|speech|whisper|music|voice)\b/.test(lower)) return "audio";
  if (/\b(multimodal|vision)\b/.test(lower)) return "multimodal";
  return "text"; // default
}

/**
 * Normalize a scraped price object to standardized format.
 */
export function normalizePricing(raw: Record<string, unknown>): NormalizedPricing {
  const result: NormalizedPricing = {};

  // Copy known fields directly
  if (typeof raw.inputPerToken === "number") result.inputPerToken = raw.inputPerToken;
  if (typeof raw.outputPerToken === "number") result.outputPerToken = raw.outputPerToken;
  if (typeof raw.perImage === "number") result.perImage = raw.perImage;
  if (typeof raw.perVideo === "number") result.perVideo = raw.perVideo;

  // Parse string-based prices
  if (typeof raw.inputPriceStr === "string") {
    const parsed = parsePricePerToken(raw.inputPriceStr);
    if (parsed !== null) result.inputPerToken = parsed;
  }

  return result;
}
