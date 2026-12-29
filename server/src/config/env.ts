import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 chars'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('2h'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true' || isProd),
  ALLOW_CUSTOMER_NAME_MOBILE_LOGIN: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().positive().max(30).default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive().max(300).default(60),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().max(10).default(5),
  SMS_PROVIDER: z.enum(['mock', 'msg91', 'twilio']).default('mock'),
  MSG91_AUTH_KEY: z.string().optional().default(''),
  MSG91_TEMPLATE_ID: z.string().optional().default(''),
  TWILIO_ACCOUNT_SID: z.string().optional().default(''),
  TWILIO_AUTH_TOKEN: z.string().optional().default(''),
  TWILIO_FROM_NUMBER: z.string().optional().default(''),
  DOCUMENT_STORAGE_DIR: z.string().default('./storage/documents'),
  OPENAI_API_KEY: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Print clear config issues without leaking secret values
  console.error('Invalid server environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

if (env.NODE_ENV === 'production' && env.SMS_PROVIDER === 'mock') {
  throw new Error('SMS_PROVIDER="mock" is forbidden in production. Configure msg91 or twilio.');
}

export const corsOrigins = env.CORS_ORIGIN.split(',')
  .map((s) => s.trim())
  .filter(Boolean);
