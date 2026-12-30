import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  API_PORT: z.coerce.number().int().min(1).max(65535),
});

export function readEnv(source: NodeJS.ProcessEnv) {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;

  // Names only: the values can be secrets.
  const names = result.error.issues.map((issue) => issue.path.join('.'));
  throw new Error(
    `Missing or invalid environment variables: ${names.join(', ')}. See .env.example.`,
  );
}
