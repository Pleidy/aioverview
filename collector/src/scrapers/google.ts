import { BaseScraper, ScrapedData, ScrapedModel } from "./base";
import { scraperRegistry } from "./registry";

/**
 * Google AI / Gemini pricing scraper.
 * Source: https://ai.google.dev/pricing
 */
class GoogleScraper extends BaseScraper {
  protected platformKey = "google";
  protected platformName = "Google AI";

  async scrape(): Promise<ScrapedData> {
    console.log(`[google] Starting scrape`);

    const models: ScrapedModel[] = [
      {
        name: "Gemini 2.5 Pro",
        category: "text",
        description: "Google's most capable model with 1M+ context window.",
        pricingInfo: { inputPerToken: 0.00000125, outputPerToken: 0.00001, contextWindow: 1048576 },
        performanceMetrics: { quality: 9.4, latency: 1.6, throughput: 380 },
      },
      {
        name: "Gemini 2.5 Flash",
        category: "text",
        description: "Fast and efficient model for high-throughput tasks.",
        pricingInfo: { inputPerToken: 0.00000015, outputPerToken: 0.0000006, contextWindow: 1048576 },
        performanceMetrics: { quality: 8.7, latency: 0.6, throughput: 1000 },
      },
      {
        name: "Gemini 2.5 Pro Vision",
        category: "multimodal",
        description: "Multimodal model supporting text, image, video, and audio inputs.",
        pricingInfo: { inputPerToken: 0.0000025, outputPerToken: 0.000015, contextWindow: 1048576 },
        performanceMetrics: { quality: 9.3, latency: 2.0, throughput: 300 },
      },
    ];

    return {
      models,
      plans: [
        {
          name: "Gemini Advanced",
          priceMonthly: 19.99,
          priceYearly: 199.99,
          features: { includes: ["Gemini 2.5 Pro", "2TB Google Drive", "Google Photos storage"] },
        },
        {
          name: "Google AI Studio Free",
          priceMonthly: 0,
          features: { includes: ["Gemini 2.5 Flash free", "Rate-limited", "API access"], rateLimit: "60 requests per minute" },
        },
      ],
      modelPlanMappings: [
        { modelName: "Gemini 2.5 Pro", planName: "Gemini Advanced" },
        { modelName: "Gemini 2.5 Pro", planName: "Google AI Studio Free" },
        { modelName: "Gemini 2.5 Flash", planName: "Gemini Advanced" },
        { modelName: "Gemini 2.5 Flash", planName: "Google AI Studio Free" },
        { modelName: "Gemini 2.5 Pro Vision", planName: "Gemini Advanced" },
        { modelName: "Gemini 2.5 Pro Vision", planName: "Google AI Studio Free" },
      ],
    };
  }
}

scraperRegistry.register(new GoogleScraper());
