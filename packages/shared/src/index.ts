import { z } from 'zod';

/** The pictures a person can have. "coffee" is a photo, the others are drawn. */
export const faces = [
  'coffee',
  'cap',
  'scarf',
  'beard',
  'bob',
  'glasses',
  'braid',
  'turban',
  'curls',
  'bun',
  'grey',
] as const;

/** What a person does. The demo has no logins, so a role is only a label. */
export const roles = ['owner', 'manager', 'supervisor', 'worker'] as const;

export const personSchema = z.object({
  id: z.number(),
  name: z.string(),
  role: z.enum(roles),
  face: z.enum(faces),
});
export type Person = z.infer<typeof personSchema>;

/** The icons a stage can have. */
export const stageIcons = [
  'cutting',
  'stitching',
  'washing',
  'quality_check',
  'packing',
  'dispatch',
  'printing',
  'embroidery',
  'dyeing',
  'pressing',
  'trimming',
  'tagging',
] as const;

/** One step in a factory. Every factory has its own list, in order. */
export const stageSchema = z.object({
  key: z.string(),
  name: z.string(),
  icon: z.enum(stageIcons),
  supervisor: personSchema,
});
export type Stage = z.infer<typeof stageSchema>;

/** Every factory ends with dispatch. This one can not be removed. */
export const lastStage = 'dispatch';
export const mostStages = 10;

/** The stage after this one, or undefined after dispatch. */
export const nextStage = (stages: Stage[], key: string): Stage | undefined =>
  stages[stages.findIndex((stage) => stage.key === key) + 1];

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
  ownerFace: z.enum(faces),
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
  currentStage: z.string(),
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
    (lot) => lot.currentStage === lastStage,
  ).length;
  return {
    lots: lots.length,
    inProduction: lots.length - dispatched,
    dispatched,
    piecesShort: lots.reduce((sum, lot) => sum + piecesShort(lot), 0),
  };
}

export const boardSchema = z.object({
  factory: factorySummarySchema.pick({ id: true, name: true, city: true }),
  stages: z.array(stageSchema),
  people: z.array(personSchema),
  lots: z.array(lotSchema),
  totals: totalsSchema,
});
export type Board = z.infer<typeof boardSchema>;

export const moveSchema = z.object({
  id: z.number(),
  fromStage: z.string(),
  toStage: z.string(),
  /** Sent along, because the stage may be gone from the factory by now. */
  stageName: z.string(),
  stageIcon: z.enum(stageIcons),
  piecesIn: z.number(),
  piecesOut: z.number(),
  movedBy: z.string(),
  createdAt: z.string(),
});
export type Move = z.infer<typeof moveSchema>;

/** One lot with its history, the oldest move first. */
export const lotDetailSchema = lotSchema.extend({
  stages: z.array(stageSchema),
  history: z.array(moveSchema),
});
export type LotDetail = z.infer<typeof lotDetailSchema>;

/** What the browser sends to move a lot. The server works out the next stage. */
export const moveRequestSchema = z.object({
  fromStage: z.string().max(60),
  piecesOut: z.number().int().min(0),
});
export type MoveRequest = z.infer<typeof moveRequestSchema>;

/** The cloth patterns that the website can draw. The database has the same list. */
export const fabrics = [
  'denim',
  'stripe',
  'check',
  'mustard',
  'dots',
  'navy',
  'linen',
  'pin',
] as const;

const nameSchema = (longest: number) => z.string().trim().min(1).max(longest);

export const newLotRequestSchema = z.object({
  lotNumber: z.string().regex(/^[0-9A-Za-z-]{1,12}$/),
  garment: nameSchema(40),
  buyer: nameSchema(40),
  fabric: z.enum(fabrics),
  pieces: z.number().int().min(1).max(100_000),
});
export type NewLotRequest = z.infer<typeof newLotRequestSchema>;

export const personRequestSchema = z.object({
  name: nameSchema(40),
  role: z.enum(roles),
  face: z.enum(faces),
});
export type PersonRequest = z.infer<typeof personRequestSchema>;

export const stageRequestSchema = z.object({
  name: nameSchema(30),
  icon: z.enum(stageIcons),
  supervisorId: z.number().int().positive(),
});
export type StageRequest = z.infer<typeof stageRequestSchema>;

/** A new stage goes in front of another one, so dispatch always stays last. */
export const newStageRequestSchema = stageRequestSchema.extend({
  before: z.string().max(60),
});
export type NewStageRequest = z.infer<typeof newStageRequestSchema>;

export const factoryRequestSchema = z.object({
  name: nameSchema(40),
  city: nameSchema(40),
});
export type FactoryRequest = z.infer<typeof factoryRequestSchema>;

export const errorSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
