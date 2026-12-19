import { pool } from '../../db/pool.js';
import type { ContactRecord, CreateContactInput, UpdateContactInput } from './contacts.schema.js';

const contactColumns = 'id, name, email, phone, created_at';

export interface PaginatedContacts {
  contacts: ContactRecord[];
  total: number;
}

export const listContacts = async (): Promise<ContactRecord[]> => {
  const result = await pool.query<ContactRecord>(
    `SELECT ${contactColumns} FROM contacts ORDER BY created_at DESC, id DESC`,
  );

  return result.rows;
};

export const listContactsPaginated = async (
  page: number,
  pageSize: number,
): Promise<PaginatedContacts> => {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
  const offset = (safePage - 1) * safePageSize;

  const [contactsResult, countResult] = await Promise.all([
    pool.query<ContactRecord>(
      `SELECT ${contactColumns}
       FROM contacts
       ORDER BY created_at DESC, id DESC
       LIMIT $1 OFFSET $2`,
      [safePageSize, offset],
    ),
    pool.query<{ total: string }>('SELECT COUNT(*)::text AS total FROM contacts'),
  ]);

  return {
    contacts: contactsResult.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  };
};

export const createContact = async (input: CreateContactInput): Promise<ContactRecord> => {
  const result = await pool.query<ContactRecord>(
    `INSERT INTO contacts (name, email, phone)
     VALUES ($1, $2, $3)
     RETURNING ${contactColumns}`,
    [input.name.trim(), input.email.trim().toLowerCase(), input.phone?.trim() || null],
  );

  const contact = result.rows[0];
  if (!contact) {
    throw new Error('Contact insert did not return a row.');
  }

  return contact;
};

export const updateContact = async (
  id: string,
  input: UpdateContactInput,
): Promise<ContactRecord | null> => {
  const result = await pool.query<ContactRecord>(
    `UPDATE contacts
     SET name = $1, email = $2, phone = $3
     WHERE id = $4
     RETURNING ${contactColumns}`,
    [input.name.trim(), input.email.trim().toLowerCase(), input.phone?.trim() || null, id],
  );

  return result.rows[0] ?? null;
};

export const deleteContact = async (id: string): Promise<boolean> => {
  const result = await pool.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);

  return result.rowCount === 1;
};
