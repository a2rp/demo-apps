import type { FastifyPluginAsync } from 'fastify';
import { deleteContact, getContacts, patchContact, postContact } from './contacts.controller.js';
import {
  contactIdParamsSchema,
  createContactSchema,
  listContactsSchema,
  updateContactSchema,
} from './contacts.schema.js';
import type {
  ContactIdParams,
  CreateContactInput,
  ListContactsQuery,
  UpdateContactInput,
} from './contacts.schema.js';

export const contactsRoutes: FastifyPluginAsync = async (app) => {
  app.get<{ Querystring: ListContactsQuery }>('/', { schema: listContactsSchema }, getContacts);

  app.post<{ Body: CreateContactInput }>('/', { schema: createContactSchema }, postContact);

  app.patch<{ Params: ContactIdParams; Body: UpdateContactInput }>(
    '/:id',
    { schema: { ...contactIdParamsSchema, ...updateContactSchema } },
    patchContact,
  );

  app.delete<{ Params: ContactIdParams }>('/:id', { schema: contactIdParamsSchema }, deleteContact);
};
