import { z } from 'zod';

/** The stages of a lot, in order. The database has the same list as the enum "stage". */
export const stages = [
  'cutting',
  'stitching',
  'washing',
  'quality_check',
  'packing',
  'dispatch',
] as const;

export type Stage = (typeof stages)[number];

export const healthSchema = z.object({
  status: z.enum(['ok', 'error']),
  database: z.enum(['ok', 'error']),
});

export type Health = z.infer<typeof healthSchema>;
