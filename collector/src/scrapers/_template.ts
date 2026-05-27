import { BaseScraper, ScrapedData } from "./base";
import { scraperRegistry } from "./registry";

/**
 * Template for implementing a new platform scraper.
 *
 * Steps:
 * 1. Copy this file to `./{platform-name}.ts`
 * 2. Replace all "Template" / "template" with your platform's name
 * 3. Implement the scrape() method
 * 4. Import in registry and register
 *
 * If the pricing page requires JavaScript rendering, use Playwright:
 *   const { browser, page } = await this.launchBrowser();
 *   await page.goto('https://example.com/pricing');
 *   const html = await page.content();
 *   await this.closeBrowser(browser);
 *
 * If the page is static HTML, use Cheerio:
 *   const html = await this.fetchHtml('https://example.com/pricing');
 *   const $ = this.parseHtml(html);
 */
class TemplateScraper extends BaseScraper {
  protected platformKey = "template";
  protected platformName = "Template Platform";

  async scrape(): Promise<ScrapedData> {
    console.log(`[template] Starting scrape for ${this.platformName}`);

    // Example: Fetch HTML
    const html = await this.fetchHtml("https://example.com/pricing");
    const $ = this.parseHtml(html);

    // Example: Extract model data
    const models = [];
    // $('.model-row').each((_, el) => {
    //   models.push({
    //     name: $(el).find('.name').text().trim(),
    //     category: 'text',
    //     pricingInfo: { inputPerToken: 0.00001, outputPerToken: 0.00003 },
    //   });
    // });

    return {
      models,
      plans: [],
      modelPlanMappings: [],
    };
  }
}

// Register the scraper
// scraperRegistry.register(new TemplateScraper());
