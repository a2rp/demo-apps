import { buildApp } from "./app.js";
import { env } from "./config/env.js";

const app = buildApp();

try {
    const address = await app.listen({ port: env.port, host: env.host });
    app.log.info(`CRM demo API listening at ${address}`);
} catch (error) {
    app.log.error(error);
    process.exitCode = 1;
}
