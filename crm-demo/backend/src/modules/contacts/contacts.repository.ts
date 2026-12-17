import { pool } from "../../db/pool.js";
import type { ContactRecord, CreateContactInput } from "./contacts.schema.js";

const contactColumns = "id, name, email, phone, created_at";

export const listContacts = async (): Promise<ContactRecord[]> => {
  const result = await pool.query<ContactRecord>(
    `SELECT ${contactColumns} FROM contacts ORDER BY created_at DESC, id DESC`,
  );

  return result.rows;
};

export const createContact = async (
  input: CreateContactInput,
): Promise<ContactRecord> => {
  const result = await pool.query<ContactRecord>(
    `INSERT INTO contacts (name, email, phone)
     VALUES ($1, $2, $3)
     RETURNING ${contactColumns}`,
    [input.name.trim(), input.email.trim().toLowerCase(), input.phone?.trim() || null],
  );

  const contact = result.rows[0];
  if (!contact) {
    throw new Error("Contact insert did not return a row.");
  }

  return contact;
};
