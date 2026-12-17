import {
  createContact as insertContact,
  listContacts as selectContacts,
} from "./contacts.repository.js";
import type { ContactRecord, CreateContactInput } from "./contacts.schema.js";

export class DuplicateContactEmailError extends Error {
  constructor() {
    super("A contact with this email already exists.");
    this.name = "DuplicateContactEmailError";
  }
}

export const listContacts = (): Promise<ContactRecord[]> => selectContacts();

export const createContact = async (
  input: CreateContactInput,
): Promise<ContactRecord> => {
  try {
    return await insertContact({
      ...input,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim(),
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new DuplicateContactEmailError();
    }

    throw error;
  }
};
