import { BaseScraper } from "./base";

class ScraperRegistry {
  private scrapers = new Map<string, BaseScraper>();

  register(scraper: BaseScraper): void {
    const key = scraper["platformKey"];
    if (this.scrapers.has(key)) {
      console.warn(`[registry] Overwriting existing scraper for: ${key}`);
    }
    this.scrapers.set(key, scraper);
  }

  get(platformKey: string): BaseScraper | undefined {
    return this.scrapers.get(platformKey);
  }

  getAllPlatformKeys(): string[] {
    return Array.from(this.scrapers.keys());
  }
}

export const scraperRegistry = new ScraperRegistry();
