import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// "QPort v2" at acente.quicksigorta.com -> portal.quicksigorta.com/login.
// Structurally near-identical to QuickSigortaConnector's "CPort v2"
// (portal.corpussigorta.com.tr) — likely the same portal-software vendor
// selling to different insurers — but this is a distinct domain/login, so
// it's its own connector. Whether quicksigorta.com and corpussigorta.com.tr
// are the same legal company or two different ones is unresolved; keeping
// both connectors either way since they're genuinely different login
// targets. No CAPTCHA/Cloudflare challenge seen on the login form.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class QuickSigortaComConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "quicksigorta-com";
  protected readonly loginUrl = "https://acente.quicksigorta.com/";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.getByRole("link", { name: "Giriş Yap" }).click();
    await page.waitForURL(/portal\.quicksigorta\.com\/login/);

    await page.locator("#username").fill(credentials.username);
    await page.locator("#password").fill(credentials.password);
    await page.getByRole("button", { name: "Giriş Yap" }).click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("/login")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "quicksigorta-com: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
