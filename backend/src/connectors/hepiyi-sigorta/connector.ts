import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Hepiyi Sigorta agent portal. Classic server-rendered ASP.NET Core form
// (ids confirmed from the live, unauthenticated login page) — no
// CAPTCHA/Cloudflare challenge seen, unlike Allianz/AXA.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class HepiyiSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "hepiyi-sigorta";
  protected readonly loginUrl = "https://acente.hepiyi.com.tr/";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.locator("#UserName").fill(credentials.username);
    await page.locator("#Password").fill(credentials.password);
    await page.locator("#kt_sign_in_submit").click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("/HiAccount/Login")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "hepiyi-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
