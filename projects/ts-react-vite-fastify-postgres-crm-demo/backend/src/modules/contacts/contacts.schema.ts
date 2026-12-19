import type { FastifySchema } from 'fastify';

export interface CreateContactInput {
  name: string;
  email: string;
  phone?: string;
}

export type UpdateContactInput = CreateContactInput;

export interface ListContactsQuery {
  page?: number;
  pageSize?: number;
}

export interface ContactIdParams {
  id: string;
}

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  created_at: Date;
}

export const createContactSchema: FastifySchema = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['name', 'email'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 120 },
      email: { type: 'string', format: 'email', maxLength: 254 },
      phone: { type: 'string', maxLength: 40 },
    },
  },
};

export const listContactsSchema: FastifySchema = {
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: {
      page: { type: 'integer', minimum: 1, default: 1 },
      pageSize: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
    },
  },
};

export const contactIdParamsSchema: FastifySchema = {
  params: {
    type: 'object',
    additionalProperties: false,
    required: ['id'],
    properties: {
      id: { type: 'string', pattern: '^[1-9][0-9]{0,18}$' },
    },
  },
};

export const updateContactSchema: FastifySchema = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['name', 'email'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 120 },
      email: { type: 'string', format: 'email', maxLength: 254 },
      phone: { type: 'string', maxLength: 40 },
    },
  },
};
