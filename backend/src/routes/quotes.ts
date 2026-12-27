import type { FastifyInstance } from "fastify";
import { collectQuotes } from "../connectors/orchestrator.js";
import { MockInsurerConnector } from "../connectors/mock-insurer/connector.js";
import { QuickSigortaConnector } from "../connectors/quick-sigorta/connector.js";
import { HepiyiSigortaConnector } from "../connectors/hepiyi-sigorta/connector.js";
import { HdiSigortaConnector } from "../connectors/hdi-sigorta/connector.js";
import { DogaSigortaConnector } from "../connectors/doga-sigorta/connector.js";
import { EthicaSigortaConnector } from "../connectors/ethica-sigorta/connector.js";
import { QuickSigortaComConnector } from "../connectors/quicksigorta-com/connector.js";
import { UnicoSigortaConnector } from "../connectors/unico-sigorta/connector.js";
import { BereketSigortaConnector } from "../connectors/bereket-sigorta/connector.js";
import type { AgencyCredentials, InsurerConnector, QuoteRequest } from "../connectors/types.js";

// Registry of active connectors. Real insurer connectors get added here as
// they're built — the route/orchestrator code never needs to change.
const connectors: InsurerConnector[] = [
  new MockInsurerConnector(),
  new QuickSigortaConnector(),
  new HepiyiSigortaConnector(),
  new HdiSigortaConnector(),
  new DogaSigortaConnector(),
  new EthicaSigortaConnector(),
  new QuickSigortaComConnector(),
  new UnicoSigortaConnector(),
  new BereketSigortaConnector(),
];

interface QuoteRequestBody {
  request: QuoteRequest;
  credentialsByInsurer: Record<string, AgencyCredentials>;
}

export async function quoteRoutes(app: FastifyInstance) {
  app.post<{ Body: QuoteRequestBody }>("/quotes", async (req, reply) => {
    const { request, credentialsByInsurer } = req.body;

    if (!request?.branch || !credentialsByInsurer) {
      return reply.code(400).send({ error: "request.branch and credentialsByInsurer are required" });
    }

    const aggregated = await collectQuotes(connectors, credentialsByInsurer, request);
    return aggregated;
  });
}
