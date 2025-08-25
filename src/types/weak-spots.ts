import { z } from 'zod';
import { TenseIdSchema } from '.';

// Weak Spots
export const ConceptWeaknessSchema = z.object({
  concept_tag: z.string(),
  attempts: z.number().int().nonnegative(),
  wrong: z.number().int().nonnegative(),
  wrong_rate: z.number().min(0).max(1),
  score: z.number().min(0)
});

export type ConceptWeakness = z.infer<typeof ConceptWeaknessSchema>;

export const WeakSpotsResponseSchema = z.object({
  concepts: z.array(ConceptWeaknessSchema),
  recommend_topics: z.array(TenseIdSchema)
});

export type WeakSpotsResponse = z.infer<typeof WeakSpotsResponseSchema>;
