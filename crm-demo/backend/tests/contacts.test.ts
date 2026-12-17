import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';

describe('POST /api/contacts', () => {
  it('rejects an invalid contact before reaching the database', async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/api/contacts',
        payload: { name: '', email: 'not-an-email' },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toHaveProperty('message');
    } finally {
      await app.close();
    }
  });
});
