import { chromium, type Page } from "playwright";
import type {
  AgencyCredentials,
  InsurerConnector,
  QuoteRequest,
  QuoteResult,
} from "../types.js";

// Base class for connectors that automate an insurer's agent portal with a
// real browser, because no official API is available (or hasn't been
// requested/granted yet). Subclasses only implement the insurer-specific
// login + quote-scraping steps; browser lifecycle is handled here.
export abstract class PlaywrightInsurerConnector implements InsurerConnector {
  abstract readonly insurerId: string;
  readonly kind = "rpa" as const;

  protected abstract readonly loginUrl: string;

  async getQuote(
    credentials: AgencyCredentials,
    request: QuoteRequest,
  ): Promise<QuoteResult> {
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.goto(this.loginUrl, { waitUntil: "domcontentloaded" });
      await this.login(page, credentials);
      return await this.fetchQuote(page, request);
    } finally {
      await browser.close();
    }
  }

  protected abstract login(page: Page, credentials: AgencyCredentials): Promise<void>;
  protected abstract fetchQuote(page: Page, request: QuoteRequest): Promise<QuoteResult>;
}
