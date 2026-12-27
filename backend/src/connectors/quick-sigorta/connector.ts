import type { Page } from "playwright";
import { PlaywrightInsurerConnector } from "../rpa/playwright-connector.js";
import type { QuoteRequest, QuoteResult } from "../types.js";

// Corpus Sigorta's "CPort v2" agent portal (branded "Quick Sigorta" on the
// login screen). Confirmed by inspecting the live, unauthenticated login
// page: plain React/MUI form, #username + password field, "Giriş Yap"
// submit button, no CAPTCHA/Cloudflare challenge visible (unlike Allianz's
// AzNET — see project notes). The #password selector below is inferred from
// the same MUI pattern as #username, not directly confirmed — verify it the
// first time this actually runs.
//
// Everything past login is unmapped: nobody has signed in yet to show us the
// quote form or result page, and that needs a real agent session to capture
// (Playwright codegen — `npx playwright codegen https://portal.corpussigorta.com.tr/login`
// — run by someone who can actually log in, or a manual login while we watch
// the DOM structure). Do not paste real credentials into chat to do this.
export class QuickSigortaConnector extends PlaywrightInsurerConnector {
  readonly insurerId = "quick-sigorta";
  protected readonly loginUrl = "https://portal.corpussigorta.com.tr/login";

  protected async login(
    page: Page,
    credentials: { username: string; password: string },
  ): Promise<void> {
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
      "quick-sigorta: teklif alma akışı henüz eşlenmedi (login sonrası ekranlar bilinmiyor)",
    );
  }
}
