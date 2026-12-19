import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const contactServices = vi.hoisted(() => ({
  createContact: vi.fn(),
  deleteContact: vi.fn(),
  listContactsPaginated: vi.fn(),
  updateContact: vi.fn(),
  DuplicateContactEmailError: class DuplicateContactEmailError extends Error {},
  ContactNotFoundError: class ContactNotFoundError extends Error {},
}));

vi.mock('../src/modules/contacts/contacts.service.js', () => contactServices);

import { buildApp } from '../src/app.js';

const contact = {
  id: '1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: null,
  created_at: '2026-12-18T00:00:00.000Z',
};

describe('contacts API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    contactServices.listContactsPaginated.mockResolvedValue({ contacts: [contact], total: 11 });
    contactServices.createContact.mockResolvedValue(contact);
    contactServices.updateContact.mockResolvedValue({ ...contact, name: 'Ada Updated' });
    contactServices.deleteContact.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns contacts with pagination metadata', async () => {
    const app = buildApp();

    try {
      const response = await app.inject({ method: 'GET', url: '/api/contacts?page=2&pageSize=5' });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({
        data: [contact],
        pagination: { page: 2, pageSize: 5, total: 11, totalPages: 3 },
      });
      expect(contactServices.listContactsPaginated).toHaveBeenCalledWith(2, 5);
    } finally {
      await app.close();
    }
  });

  it('rejects invalid pagination before calling the service', async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: 'GET',
        url: '/api/contacts?page=0&pageSize=101',
      });

      expect(response.statusCode).toBe(400);
      expect(contactServices.listContactsPaginated).not.toHaveBeenCalled();
    } finally {
      await app.close();
    }
  });

  it('validates and creates a contact', async () => {
    const app = buildApp();

    try {
      const invalidResponse = await app.inject({
        method: 'POST',
        url: '/api/contacts',
        payload: { name: '', email: 'not-an-email' },
      });
      expect(invalidResponse.statusCode).toBe(400);
      expect(contactServices.createContact).not.toHaveBeenCalled();

      const response = await app.inject({
        method: 'POST',
        url: '/api/contacts',
        payload: { name: 'Ada Lovelace', email: 'ada@example.com' },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toEqual({ data: contact });
    } finally {
      await app.close();
    }
  });

  it('returns a conflict when a contact email already exists', async () => {
    const app = buildApp();
    contactServices.createContact.mockRejectedValueOnce(
      new contactServices.DuplicateContactEmailError('A contact with this email already exists.'),
    );

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/api/contacts',
        payload: { name: 'Ada Lovelace', email: 'ada@example.com' },
      });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toEqual({
        error: { message: 'A contact with this email already exists.' },
      });
    } finally {
      await app.close();
    }
  });

  it('updates a contact and rejects an invalid id', async () => {
    const app = buildApp();

    try {
      const invalidResponse = await app.inject({
        method: 'PATCH',
        url: '/api/contacts/0',
        payload: { name: 'Ada Lovelace', email: 'ada@example.com' },
      });
      expect(invalidResponse.statusCode).toBe(400);
      expect(contactServices.updateContact).not.toHaveBeenCalled();

      const response = await app.inject({
        method: 'PATCH',
        url: '/api/contacts/1',
        payload: { name: 'Ada Updated', email: 'ada@example.com' },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ data: { ...contact, name: 'Ada Updated' } });
      expect(contactServices.updateContact).toHaveBeenCalledWith('1', {
        name: 'Ada Updated',
        email: 'ada@example.com',
      });
    } finally {
      await app.close();
    }
  });

  it('deletes a contact and returns not found for a missing one', async () => {
    const app = buildApp();

    try {
      const response = await app.inject({ method: 'DELETE', url: '/api/contacts/1' });

      expect(response.statusCode).toBe(204);
      expect(contactServices.deleteContact).toHaveBeenCalledWith('1');

      contactServices.deleteContact.mockRejectedValueOnce(
        new contactServices.ContactNotFoundError('Contact was not found.'),
      );
      const missingResponse = await app.inject({ method: 'DELETE', url: '/api/contacts/2' });

      expect(missingResponse.statusCode).toBe(404);
      expect(missingResponse.json()).toEqual({ error: { message: 'Contact was not found.' } });
    } finally {
      await app.close();
    }
  });
});
