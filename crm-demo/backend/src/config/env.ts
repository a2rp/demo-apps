import 'dotenv/config';

const rawPort = process.env.PORT ?? '3000';
const port = Number(rawPort);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

export const env = {
  port,
  host: process.env.HOST?.trim() || '127.0.0.1',
  databaseUrl: process.env.DATABASE_URL?.trim() || undefined,
};
