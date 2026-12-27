import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Bereket Sigorta's "Narline" agent platform (narline.bereket.com.tr),
// which immediately JS-redirects through an auth capsule to
// kapsul.bereket.com.tr/sign-in — that's where the actual login form is.
// No CAPTCHA/Cloudflare challenge seen. The form fields have no id, only
// name="email"/name="password".
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class BereketSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "bereket-sigorta";
  protected readonly loginUrl = "https://narline.bereket.com.tr/";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.waitForURL(/kapsul\.bereket\.com\.tr\/sign-in/);

    await page.locator('input[name="email"]').fill(credentials.username);
    await page.locator('input[name="password"]').fill(credentials.password);
    await page.locator('button[type="submit"]').click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("kapsul.bereket.com.tr/sign-in")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "bereket-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
