import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// HDI Sigorta "HDI DEA" agent portal. Laravel-style server-rendered login
// form (ids confirmed from the live, unauthenticated login page) — no
// CAPTCHA/Cloudflare challenge seen.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class HdiSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "hdi-sigorta";
  protected readonly loginUrl = "https://hdidea.hdisigorta.com.tr/login";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.locator("#email").fill(credentials.username);
    await page.locator("#password").fill(credentials.password);
    await page.getByRole("button", { name: "Giriş" }).click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("/login")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "hdi-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
