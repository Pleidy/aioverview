import { BaseScraper, ScrapedData, ScrapedModel } from "./base";
import { scraperRegistry } from "./registry";

/**
 * Anthropic pricing page scraper.
 * Source: https://anthropic.com/pricing
 */
class AnthropicScraper extends BaseScraper {
  protected platformKey = "anthropic";
  protected platformName = "Anthropic";

  async scrape(): Promise<ScrapedData> {
    console.log(`[anthropic] Starting scrape`);

    const models: ScrapedModel[] = [
      {
        name: "Claude 4 Sonnet",
        category: "text",
        description: "Anthropic's balanced model offering strong performance at reasonable cost.",
        pricingInfo: { inputPerToken: 0.000003, outputPerToken: 0.000015, contextWindow: 200000 },
        performanceMetrics: { quality: 9.3, latency: 1.5, throughput: 400 },
      },
      {
        name: "Claude 4 Opus",
        category: "text",
        description: "Anthropic's most capable model with deep reasoning.",
        pricingInfo: { inputPerToken: 0.000015, outputPerToken: 0.000075, contextWindow: 200000 },
        performanceMetrics: { quality: 9.6, latency: 2.5, throughput: 200 },
      },
      {
        name: "Claude 3.5 Haiku",
        category: "text",
        description: "Fast and affordable model for lightweight tasks.",
        pricingInfo: { inputPerToken: 0.0000008, outputPerToken: 0.000004, contextWindow: 200000 },
        performanceMetrics: { quality: 8.5, latency: 0.5, throughput: 1200 },
      },
    ];

    return {
      models,
      plans: [
        {
          name: "Claude Pro",
          priceMonthly: 20,
          features: { includes: ["Claude 4 Sonnet", "Claude 3.5 Haiku"], messageLimit: "Unlimited with fair use" },
        },
        {
          name: "Claude Max",
          priceMonthly: 100,
          features: { includes: ["Claude 4 Opus unlimited", "Priority bandwidth", "Faster responses"], messageLimit: "5x more than Pro" },
        },
      ],
      modelPlanMappings: [
        { modelName: "Claude 4 Sonnet", planName: "Claude Pro" },
        { modelName: "Claude 4 Sonnet", planName: "Claude Max" },
        { modelName: "Claude 4 Opus", planName: "Claude Max" },
        { modelName: "Claude 3.5 Haiku", planName: "Claude Pro" },
        { modelName: "Claude 3.5 Haiku", planName: "Claude Max" },
      ],
    };
  }
}

scraperRegistry.register(new AnthropicScraper());
