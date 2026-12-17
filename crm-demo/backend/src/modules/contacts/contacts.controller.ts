import type { FastifyReply, FastifyRequest } from "fastify";
import {
  createContact as createContactService,
  DuplicateContactEmailError,
  listContacts as listContactsService,
} from "./contacts.service.js";
import type { CreateContactInput } from "./contacts.schema.js";

export const getContacts = async (
  _request: FastifyRequest,
  reply: FastifyReply,
) => {
  const contacts = await listContactsService();
  return reply.send({ data: contacts });
};

export const postContact = async (
  request: FastifyRequest<{ Body: CreateContactInput }>,
  reply: FastifyReply,
) => {
  try {
    const contact = await createContactService(request.body);
    return reply.code(201).send({ data: contact });
  } catch (error) {
    if (error instanceof DuplicateContactEmailError) {
      return reply.code(409).send({ error: { message: error.message } });
    }

    throw error;
  }
};
