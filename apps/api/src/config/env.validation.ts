import { z } from 'zod';

export const configSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  
  // Database
  DATABASE_URL: z.string().url(),
  
  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  
  // AI
  GEMINI_API_KEY: z.string().min(1, 'Gemini API key is required'),
  
  // Pinecone
  PINECONE_API_KEY: z.string().min(1, 'Pinecone API key is required'),
  PINECONE_INDEX: z.string().default('jarvis-embeddings'),
  PINECONE_ENVIRONMENT: z.string().default('gcp-starter'),
  
  // Security
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_TTL: z.coerce.number().default(60),
  RATE_LIMIT_MAX: z.coerce.number().default(10),
});

export type Config = z.infer<typeof configSchema>;

export function validateConfig() {
  return configSchema.parse(process.env);
}
