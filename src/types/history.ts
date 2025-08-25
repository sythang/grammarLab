import { z } from 'zod';
import { QuizGradeSchema, QuizSchema } from '.';

// Enhanced Result Types
export const ResultSummarySchema = z.object({
  result_id: z.string().uuid(),
  quiz_session_id: z.string().uuid(),
  created_at: z.string(),
  correct: z.number(),
  total: z.number(),
  percent: z.number().min(0).max(100)
});

export type ResultSummary = z.infer<typeof ResultSummarySchema>;

export const ResultsResponseSchema = z.object({
  items: z.array(ResultSummarySchema),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative()
});

export type ResultsResponse = z.infer<typeof ResultsResponseSchema>;

// Detailed Result
export const ResultDetailSchema = z.object({
  result_id: z.string().uuid(),
  quiz_session_id: z.string().uuid(),
  created_at: z.string(),
  percent: z.number().min(0).max(100),
  correct: z.number(),
  total: z.number(),
  breakdown_json: QuizGradeSchema,
  quiz_json: QuizSchema
});

export type ResultDetail = z.infer<typeof ResultDetailSchema>;

export const ResultDetailResponseSchema = z.object({
  result: ResultDetailSchema
});

export type ResultDetailResponse = z.infer<typeof ResultDetailResponseSchema>;
