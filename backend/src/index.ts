import Fastify from "fastify";
import { config } from "./config.js";
import { healthRoutes } from "./routes/health.js";
import { quoteRoutes } from "./routes/quotes.js";

const app = Fastify({ logger: true });

await app.register(healthRoutes);
await app.register(quoteRoutes);

app.listen({ port: config.port, host: "0.0.0.0" }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
