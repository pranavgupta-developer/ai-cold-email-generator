import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  // Server
  PORT: z.string().default('5000').transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // MongoDB
  MONGO_URI: z.string().url({ message: 'MONGO_URI must be a valid MongoDB connection string' }),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),

  // AI
  CLAUDE_API_KEY: z.string().startsWith('sk-ant-', { message: 'CLAUDE_API_KEY must start with sk-ant-' }).optional(),
  OPENAI_API_KEY: z.string().startsWith('sk-', { message: 'OPENAI_API_KEY must start with sk-' }).optional(),
  GEMINI_API_KEY: z.string().min(10, 'GEMINI_API_KEY is required if using Gemini').optional(),

  // Email (Nodemailer)
  EMAIL_HOST: z.string().default('smtp.gmail.com'),
  EMAIL_PORT: z.string().default('587').transform(Number),
  EMAIL_USER: z.string().email({ message: 'EMAIL_USER must be a valid email address' }).optional(),
  EMAIL_PASS: z.string().optional(),

  // CORS
  CLIENT_URL: z.string().url({ message: 'CLIENT_URL must be a URL' }).default('http://localhost:5173'),

  // Redis
  REDIS_URL: z.string().default('redis://127.0.0.1:6379'),
}).refine(
  (data) => data.CLAUDE_API_KEY || data.OPENAI_API_KEY || data.GEMINI_API_KEY,
  {
    message: 'At least one AI API key must be provided: CLAUDE_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY',
    path: ['CLAUDE_API_KEY'],
  }
);

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  parsed.error.errors.forEach((err) => {
    console.error(`  • ${err.path.join('.')}: ${err.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;
