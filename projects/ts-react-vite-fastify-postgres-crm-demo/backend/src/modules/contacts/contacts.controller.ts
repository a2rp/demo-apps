import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  createContact as createContactService,
  ContactNotFoundError,
  deleteContact as deleteContactService,
  DuplicateContactEmailError,
  listContactsPaginated,
  updateContact as updateContactService,
} from './contacts.service.js';
import type {
  ContactIdParams,
  CreateContactInput,
  ListContactsQuery,
  UpdateContactInput,
} from './contacts.schema.js';

const sendContactError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof DuplicateContactEmailError) {
    return reply.code(409).send({ error: { message: error.message } });
  }

  if (error instanceof ContactNotFoundError) {
    return reply.code(404).send({ error: { message: error.message } });
  }

  throw error;
};

export const getContacts = async (
  request: FastifyRequest<{ Querystring: ListContactsQuery }>,
  reply: FastifyReply,
) => {
  const page = request.query.page ?? 1;
  const pageSize = request.query.pageSize ?? 10;
  const result = await listContactsPaginated(page, pageSize);

  return reply.send({
    data: result.contacts,
    pagination: {
      page,
      pageSize,
      total: result.total,
      totalPages: Math.ceil(result.total / pageSize),
    },
  });
};

export const postContact = async (
  request: FastifyRequest<{ Body: CreateContactInput }>,
  reply: FastifyReply,
) => {
  try {
    const contact = await createContactService(request.body);
    return reply.code(201).send({ data: contact });
  } catch (error) {
    return sendContactError(error, reply);
  }
};

export const patchContact = async (
  request: FastifyRequest<{ Params: ContactIdParams; Body: UpdateContactInput }>,
  reply: FastifyReply,
) => {
  try {
    const contact = await updateContactService(request.params.id, request.body);
    return reply.send({ data: contact });
  } catch (error) {
    return sendContactError(error, reply);
  }
};

export const deleteContact = async (
  request: FastifyRequest<{ Params: ContactIdParams }>,
  reply: FastifyReply,
) => {
  try {
    await deleteContactService(request.params.id);
    return reply.code(204).send();
  } catch (error) {
    return sendContactError(error, reply);
  }
};
