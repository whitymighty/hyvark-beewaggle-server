import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  encryptionKey: process.env.ENCRYPTION_KEY ?? '',
  adminApiToken: process.env.ADMIN_API_TOKEN ?? '',
  capabilityMode:
    process.env.BEEWAGGLE_CAPABILITY_MODE ?? 'subscription_based',
  templateCatalog: process.env.BEEWAGGLE_TEMPLATE_CATALOG ?? 'commercial',
  defaultLocale: process.env.BEEWAGGLE_DEFAULT_LOCALE ?? 'en',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:3001,http://localhost:8080')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
}));
