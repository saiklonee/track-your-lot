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

export const stageSchema = z.enum(stages);
export type Stage = z.infer<typeof stageSchema>;

/** The stage as people say it: "quality check". */
export const stageName = (stage: Stage) => stage.replace('_', ' ');

/** The stage after this one, or undefined after dispatch. */
export const nextStage = (stage: Stage): Stage | undefined =>
  stages[stages.indexOf(stage) + 1];

export const healthSchema = z.object({
  status: z.enum(['ok', 'error']),
  database: z.enum(['ok', 'error']),
});
export type Health = z.infer<typeof healthSchema>;

export const factorySummarySchema = z.object({
  id: z.number(),
  name: z.string(),
  city: z.string(),
  ownerName: z.string(),
  lotCount: z.number(),
});
export type FactorySummary = z.infer<typeof factorySummarySchema>;

export const lotSchema = z.object({
  id: z.number(),
  lotNumber: z.string(),
  garment: z.string(),
  buyer: z.string(),
  fabric: z.string(),
  startPieces: z.number(),
  currentStage: stageSchema,
  currentPieces: z.number(),
});
export type Lot = z.infer<typeof lotSchema>;

/** Missing pieces are always calculated, never saved. */
export const piecesShort = (lot: Lot) => lot.startPieces - lot.currentPieces;

export const totalsSchema = z.object({
  lots: z.number(),
  inProduction: z.number(),
  dispatched: z.number(),
  piecesShort: z.number(),
});
export type Totals = z.infer<typeof totalsSchema>;

/** Counts a list of lots. The API and the board use the same function. */
export function countTotals(lots: Lot[]): Totals {
  const dispatched = lots.filter(
    (lot) => lot.currentStage === 'dispatch',
  ).length;
  return {
    lots: lots.length,
    inProduction: lots.length - dispatched,
    dispatched,
    piecesShort: lots.reduce((sum, lot) => sum + piecesShort(lot), 0),
  };
}

export const boardSchema = z.object({
  factory: factorySummarySchema.omit({ lotCount: true }),
  supervisors: z.array(z.object({ stage: stageSchema, name: z.string() })),
  lots: z.array(lotSchema),
  totals: totalsSchema,
});
export type Board = z.infer<typeof boardSchema>;

export const moveSchema = z.object({
  id: z.number(),
  fromStage: stageSchema,
  toStage: stageSchema,
  piecesIn: z.number(),
  piecesOut: z.number(),
  movedBy: z.string(),
  createdAt: z.string(),
});
export type Move = z.infer<typeof moveSchema>;

/** One lot with its history, the oldest move first. */
export const lotDetailSchema = lotSchema.extend({
  history: z.array(moveSchema),
});
export type LotDetail = z.infer<typeof lotDetailSchema>;

/** What the browser sends to move a lot. The server works out the next stage. */
export const moveRequestSchema = z.object({
  fromStage: stageSchema,
  piecesOut: z.number().int().min(0),
});
export type MoveRequest = z.infer<typeof moveRequestSchema>;

export const errorSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
