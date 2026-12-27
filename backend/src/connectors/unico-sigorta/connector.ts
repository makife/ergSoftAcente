import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Unico Sigorta's "Mavi" agent portal (mavi.unicosigorta.com.tr/AvivaBPM —
// "Aviva" being Unico's former name before rebranding). JSF/BPM-based form,
// no CAPTCHA/Cloudflare challenge seen. The username field uppercases on
// keyup in the real page (cosmetic only, Playwright's fill() bypasses it),
// so we uppercase it ourselves to match what the server actually expects.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class UnicoSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "unico-sigorta";
  protected readonly loginUrl = "https://mavi.unicosigorta.com.tr/AvivaBPM/login.xhtml";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.locator("#j_username").fill(credentials.username.toUpperCase());
    await page.locator("#j_password").fill(credentials.password);
    await page.locator("#loginCommandButton").click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("login.xhtml")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "unico-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
