import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Doğa Sigorta's "İş Ortağı İşlem Merkezi" (Angular SPA at ortak.dogasigorta.com),
// which hands off auth to a separate Ada Yazılım identity service
// (adaauth.dogasigorta.com — same vendor/platform, "Ada Insurance Core",
// also seen behind other insurers' portals). No CAPTCHA/Cloudflare challenge
// seen on the actual login form.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class DogaSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "doga-sigorta";
  protected readonly loginUrl = "https://ortak.dogasigorta.com/";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    // The landing screen is just a splash card; "Giriş Yap" there navigates
    // to the real login form on adaauth.dogasigorta.com.
    await page.getByRole("button", { name: "Giriş Yap" }).click();
    await page.waitForURL(/adaauth\.dogasigorta\.com/);

    await page.locator("#Username").fill(credentials.username);
    await page.locator("#Password").fill(credentials.password);
    await page.getByRole("button", { name: "Giriş Yap" }).click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("adaauth.dogasigorta.com")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "doga-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
