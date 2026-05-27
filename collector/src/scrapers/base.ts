import { Browser, Page, chromium } from "playwright";
import * as cheerio from "cheerio";

export interface ScrapedModel {
  name: string;
  category: string;
  description?: string;
  pricingInfo: Record<string, unknown>;
  performanceMetrics?: Record<string, unknown>;
  externalUrl?: string;
}

export interface ScrapedPlan {
  name: string;
  priceMonthly?: number;
  priceYearly?: number;
  features: Record<string, unknown>;
  externalUrl?: string;
}

export interface ScrapedData {
  models: ScrapedModel[];
  plans: ScrapedPlan[];
  modelPlanMappings: Array<{ modelName: string; planName: string }>;
}

export abstract class BaseScraper {
  protected abstract platformKey: string;
  protected abstract platformName: string;

  abstract scrape(): Promise<ScrapedData>;

  // Playwright helpers
  protected async launchBrowser(): Promise<{ browser: Browser; page: Page }> {
    const browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    });

    const page = await browser.newPage({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      viewport: { width: 1280, height: 800 },
    });

    page.setDefaultTimeout(30000);
    page.setDefaultNavigationTimeout(60000);

    return { browser, page };
  }

  protected async closeBrowser(browser: Browser): Promise<void> {
    try {
      await browser.close();
    } catch {
      // Ignore close errors
    }
  }

  // Cheerio helpers for static HTML
  protected fetchHtml(url: string): Promise<string> {
    return fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      },
    }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return res.text();
    });
  }

  protected parseHtml(html: string): cheerio.CheerioAPI {
    return cheerio.load(html);
  }
}
