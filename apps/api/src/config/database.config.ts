import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  user: process.env.DATABASE_USER ?? 'beewaggle',
  password: process.env.DATABASE_PASSWORD ?? 'beewaggle',
  name: process.env.DATABASE_NAME ?? 'beewaggle',
  ssl: process.env.DATABASE_SSL === 'true',
}));
