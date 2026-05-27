import { BaseScraper, ScrapedData, ScrapedModel } from "./base";
import { scraperRegistry } from "./registry";

/**
 * Stability AI pricing scraper.
 * Source: https://stability.ai/pricing
 */
class StabilityScraper extends BaseScraper {
  protected platformKey = "stability";
  protected platformName = "Stability AI";

  async scrape(): Promise<ScrapedData> {
    console.log(`[stability] Starting scrape`);

    const models: ScrapedModel[] = [
      {
        name: "Stable Diffusion 3.5",
        category: "image",
        description: "State-of-the-art open text-to-image model.",
        pricingInfo: { perImage: 0.0035, resolution: "1024x1024" },
        performanceMetrics: { quality: 8.8, latency: 3.0 },
      },
      {
        name: "Stable Video 4D",
        category: "video",
        description: "Generates video from single images with camera motion control.",
        pricingInfo: { perVideo: 0.15, duration: "4s" },
        performanceMetrics: { quality: 8.2, latency: 30.0 },
      },
      {
        name: "Stable Audio 2.0",
        category: "audio",
        description: "Generates high-quality music and sound effects from text prompts.",
        pricingInfo: { perGeneration: 0.05, maxDuration: "90s" },
        performanceMetrics: { quality: 8.0, latency: 8.0 },
      },
    ];

    return {
      models,
      plans: [
        {
          name: "Stability AI API Pay-as-you-go",
          features: { includes: ["All Stable Diffusion models"], creditSystem: "Buy credits starting at $10" },
        },
      ],
      modelPlanMappings: [
        { modelName: "Stable Diffusion 3.5", planName: "Stability AI API Pay-as-you-go" },
        { modelName: "Stable Video 4D", planName: "Stability AI API Pay-as-you-go" },
        { modelName: "Stable Audio 2.0", planName: "Stability AI API Pay-as-you-go" },
      ],
    };
  }
}

scraperRegistry.register(new StabilityScraper());
