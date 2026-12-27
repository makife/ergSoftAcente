import type {
  AgencyCredentials,
  InsurerConnector,
  QuoteError,
  QuoteRequest,
  QuoteResult,
} from "./types.js";

const PER_INSURER_TIMEOUT_MS = 10_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export interface AggregatedQuotes {
  results: QuoteResult[];
  errors: QuoteError[];
}

// Fans a single quote request out to every connector in parallel. One slow or
// broken insurer (especially likely for RPA-based connectors) must never block
// or fail the others.
export async function collectQuotes(
  connectors: InsurerConnector[],
  credentialsByInsurer: Record<string, AgencyCredentials>,
  request: QuoteRequest,
): Promise<AggregatedQuotes> {
  const settled = await Promise.allSettled(
    connectors.map((connector) => {
      const credentials = credentialsByInsurer[connector.insurerId];
      if (!credentials) {
        return Promise.reject(new Error("missing credentials"));
      }
      return withTimeout(
        connector.getQuote(credentials, request),
        PER_INSURER_TIMEOUT_MS,
      );
    }),
  );

  const results: QuoteResult[] = [];
  const errors: QuoteError[] = [];

  settled.forEach((outcome, index) => {
    const insurerId = connectors[index].insurerId;
    if (outcome.status === "fulfilled") {
      results.push(outcome.value);
    } else {
      errors.push({ insurerId, reason: String(outcome.reason) });
    }
  });

  return { results, errors };
}
