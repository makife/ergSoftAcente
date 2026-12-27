# ergSoftAcente backend

Node.js/TypeScript API + insurer-connector orchestration, deployed to Google Cloud Run. Data lives in Neon (Postgres).

## Run locally

```
npm install
cp .env.example .env   # fill in DATABASE_URL once a Neon project exists
npm run dev
```

- `GET /health` — liveness check.
- `POST /quotes` — fans a quote request out to all registered insurer connectors in parallel (`src/connectors/orchestrator.ts`) and returns `{ results, errors }`. Currently only `mock-insurer` (`src/connectors/mock-insurer/`) is registered — it's a fake connector used to exercise the fan-out/timeout/partial-failure logic before any real insurer integration exists.

## Adding a real insurer connector

1. Implement `InsurerConnector` (`src/connectors/types.ts`) — `kind: "api"` if the insurer exposes an official web service, `kind: "rpa"` if it requires browser automation against the agent portal (e.g. with Playwright).
2. Register the instance in `src/routes/quotes.ts`'s `connectors` array.

Agency credentials per insurer are passed in on each request (`credentialsByInsurer`) rather than stored by connectors — persistence/encryption of stored credentials is a separate, not-yet-built concern (see project memory on KVKK/encryption requirements before wiring that up).
