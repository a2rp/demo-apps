import {
  createContact as insertContact,
  deleteContact as removeContact,
  listContacts as selectContacts,
  listContactsPaginated as selectContactsPaginated,
  updateContact as saveContact,
} from './contacts.repository.js';
import type { ContactRecord, CreateContactInput, UpdateContactInput } from './contacts.schema.js';

export class DuplicateContactEmailError extends Error {
  constructor() {
    super('A contact with this email already exists.');
    this.name = 'DuplicateContactEmailError';
  }
}

export class ContactNotFoundError extends Error {
  constructor() {
    super('Contact was not found.');
    this.name = 'ContactNotFoundError';
  }
}

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';

const normalizeContactInput = (input: CreateContactInput | UpdateContactInput) => ({
  ...input,
  name: input.name.trim(),
  email: input.email.trim().toLowerCase(),
  phone: input.phone?.trim(),
});

export const listContacts = (): Promise<ContactRecord[]> => selectContacts();

export const listContactsPaginated = (page: number, pageSize: number) =>
  selectContactsPaginated(page, pageSize);

export const createContact = async (input: CreateContactInput): Promise<ContactRecord> => {
  try {
    return await insertContact(normalizeContactInput(input));
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateContactEmailError();
    }

    throw error;
  }
};

export const updateContact = async (
  id: string,
  input: UpdateContactInput,
): Promise<ContactRecord> => {
  try {
    const contact = await saveContact(id, normalizeContactInput(input));
    if (!contact) {
      throw new ContactNotFoundError();
    }

    return contact;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateContactEmailError();
    }

    throw error;
  }
};

export const deleteContact = async (id: string): Promise<void> => {
  const wasDeleted = await removeContact(id);
  if (!wasDeleted) {
    throw new ContactNotFoundError();
  }
};
