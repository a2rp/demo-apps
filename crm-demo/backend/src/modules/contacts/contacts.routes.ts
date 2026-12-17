import type { FastifyPluginAsync } from "fastify";
import { getContacts, postContact } from "./contacts.controller.js";
import { createContactSchema } from "./contacts.schema.js";
import type { CreateContactInput } from "./contacts.schema.js";

export const contactsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", getContacts);

  app.post<{ Body: CreateContactInput }>(
    "/",
    { schema: createContactSchema },
    postContact,
  );
};
