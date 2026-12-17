import Fastify from "fastify";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ status: "ok" }));

const start = async (): Promise<void> => {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "127.0.0.1";

  try {
    const address = await app.listen({ port, host });
    app.log.info(`CRM demo API listening at ${address}`);
  } catch (error) {
    app.log.error(error);
    process.exitCode = 1;
  }
};

void start();
