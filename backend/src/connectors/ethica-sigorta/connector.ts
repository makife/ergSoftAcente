import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Ethica Sigorta's "Pathica" agent system. The login chain is a short SSO
// hop: pathica.ethicasigorta.com/Login.aspx -> a splash screen with just a
// "Giriş Yap" link -> npass.ethicasigorta.com.tr/giris?Code=<one-time code>,
// which is where the actual username/password form lives. The Code is
// generated per-visit, so this flow must be driven live each time rather
// than navigating straight to the npass URL.
// No CAPTCHA/Cloudflare challenge seen anywhere in the chain.
// Quote scraping past login is unmapped — see QuickSigortaConnector's
// comment for how to capture that once someone can log in for real.
export class EthicaSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "ethica-sigorta";
  protected readonly loginUrl = "https://pathica.ethicasigorta.com/Login.aspx";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
    await page.getByRole("link", { name: "Giriş Yap" }).click();
    await page.waitForURL(/npass\.ethicasigorta\.com\.tr/);

    await page.locator("#username").fill(credentials.username);
    await page.locator("#password").fill(credentials.password);
    await page.getByRole("button", { name: "Giriş Yap" }).click();
    await page.waitForLoadState("networkidle");

    if (page.url().includes("npass.ethicasigorta.com.tr")) {
      throw new Error("Giriş başarısız (kullanıcı adı/şifre hatalı olabilir)");
    }
  }

  protected async fetchQuote(_page: Page, _request: QuoteRequest): Promise<QuoteResult> {
    throw new Error(
      "ethica-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
