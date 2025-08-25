import { z } from 'zod';
import { TenseIdSchema } from '.';

// Progress Summary
export const TimelinePointSchema = z.object({
  date: z.string(),
  percent: z.number().min(0).max(100)
});

export type TimelinePoint = z.infer<typeof TimelinePointSchema>;

export const TenseProgressSchema = z.object({
  tense_id: TenseIdSchema,
  attempts: z.number().int().nonnegative(),
  avg_percent: z.number().min(0).max(100)
});

export type TenseProgress = z.infer<typeof TenseProgressSchema>;

export const ConceptProblemSchema = z.object({
  concept_tag: z.string(),
  wrong: z.number().int().nonnegative(),
  last_seen: z.string()
});

export type ConceptProblem = z.infer<typeof ConceptProblemSchema>;

export const ProgressTotalsSchema = z.object({
  sessions: z.number().int().nonnegative(),
  avg_percent: z.number().min(0).max(100),
  last_result_at: z.string().optional()
});

export type ProgressTotals = z.infer<typeof ProgressTotalsSchema>;

export const ProgressSummarySchema = z.object({
  timeline: z.array(TimelinePointSchema),
  by_tense: z.array(TenseProgressSchema),
  top_concepts: z.array(ConceptProblemSchema),
  totals: ProgressTotalsSchema
});

export type ProgressSummary = z.infer<typeof ProgressSummarySchema>;
