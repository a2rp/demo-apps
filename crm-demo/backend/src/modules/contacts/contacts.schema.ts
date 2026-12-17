import type { FastifySchema } from 'fastify';

export interface CreateContactInput {
  name: string;
  email: string;
  phone?: string;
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
