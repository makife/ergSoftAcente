import type {
  AgencyCredentials,
  InsurerConnector,
  QuoteRequest,
  QuoteResult,
} from "../types.js";

// Reference implementation used to exercise the multi-insurer orchestration
// (parallel fan-out, timeouts, partial failures) before any real insurer
// connector exists. Replace/duplicate this once the first real insurer is chosen.
export class MockInsurerConnector implements InsurerConnector {
  readonly insurerId = "mock-insurer";
  readonly kind = "api" as const;

  async getQuote(
    _credentials: AgencyCredentials,
    request: QuoteRequest,
  ): Promise<QuoteResult> {
    await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 700));

    return {
      insurerId: this.insurerId,
      premium: Math.round(1000 + Math.random() * 2000),
      currency: "TRY",
      coverageSummary: `${request.branch} - örnek teminat paketi`,
    };
  }
}
