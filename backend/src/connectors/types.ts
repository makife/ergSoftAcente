// Common contract every insurer connector implements, regardless of whether it talks
// to an official web service/API or drives a headless browser (RPA) under the hood.
// The orchestrator only ever depends on this interface.

export type InsuranceBranch =
  | "trafik"
  | "kasko"
  | "dask"
  | "konut"
  | "saglik"
  | "yangin"
  | "nakliyat";

export interface AgencyCredentials {
  username: string;
  password: string;
}

export interface QuoteRequest {
  branch: InsuranceBranch;
  // Branch-specific fields (plate/TC kimlik no for trafik-kasko, address for konut, etc.)
  // left loose for now until the first real connectors define their concrete shape.
  params: Record<string, string>;
}

export interface QuoteResult {
  insurerId: string;
  premium: number;
  currency: "TRY";
  coverageSummary: string;
  raw?: unknown;
}

export interface QuoteError {
  insurerId: string;
  reason: string;
}

export interface InsurerConnector {
  /** Unique, stable id used in config/UI, e.g. "anadolu-sigorta". */
  readonly insurerId: string;
  /** "api" connectors call an official web service; "rpa" ones automate the agent portal. */
  readonly kind: "api" | "rpa";

  getQuote(
    credentials: AgencyCredentials,
    request: QuoteRequest,
  ): Promise<QuoteResult>;
}
