import { createLogger } from "@mp-lb/helloworld-server";
import { createBackend } from "./createBackend";
import { readConfig } from "./readConfig";

const logger = createLogger({ module: "@mp-lb/helloworld-backend" });

const main = async () => {
  const config = readConfig(process.env);
  const app = createBackend(config, logger);

  const shutdown = () => {
    void app.close().catch((error: unknown) => {
      logger.error("backend.shutdown.failed", { error: String(error) });
      process.exitCode = 1;
    });
  };

  try {
    await app.listen({ port: config.port, host: "0.0.0.0" });
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
    logger.info("backend.listening", { port: config.port });
  } catch (error) {
    await app.close();
    throw error;
  }
};

void main().catch((error: unknown) => {
  logger.error("backend.start.failed", { error: String(error) });
  process.exitCode = 1;
});
