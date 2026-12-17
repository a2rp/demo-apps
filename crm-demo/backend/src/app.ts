import Fastify from "fastify";
import { contactsRoutes } from "./modules/contacts/contacts.routes.js";

export const buildApp = () => {
  const app = Fastify({ logger: true });

  app.get("/health", async () => ({ status: "ok" }));
  app.register(contactsRoutes, { prefix: "/api/contacts" });

  return app;
};
