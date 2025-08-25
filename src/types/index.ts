import { z } from 'zod';

// Base types
export const LocaleSchema = z.enum(['en', 'vi']);
export type Locale = z.infer<typeof LocaleSchema>;

export const DifficultySchema = z.number().min(1).max(5);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const TenseIdSchema = z.enum([
  'present_simple',
  'present_continuous', 
  'present_perfect',
  'present_perfect_continuous',
  'past_simple',
  'past_continuous',
  'past_perfect',
  'past_perfect_continuous',
  'future_simple',
  'future_continuous',
  'future_perfect',
  'future_perfect_continuous'
]);
export type TenseId = z.infer<typeof TenseIdSchema>;

// Quiz Generation Schema
export const QuizItemSchema = z.object({
  qid: z.string(),
  type: z.literal('mcq'),
  stem: z.string(),
  context: z.string(),
  options: z.array(z.string()).length(4),
  answer_index: z.number().min(0).max(3),
  concept_tags: z.array(z.string()),
  explanation_key: z.string()
});

export const QuizSchema = z.object({
  quiz_id: z.string(),
  meta: z.object({
    topics: z.array(TenseIdSchema),
    difficulty: DifficultySchema,
    length: z.number().min(5).max(30),
    seed: z.number()
  }),
  items: z.array(QuizItemSchema)
});

// Quiz Generation Request
export const QuizGenerateRequestSchema = z.object({
  topics: z.array(TenseIdSchema).optional(),
  tense_ids: z.array(TenseIdSchema).optional(),
  difficulty: DifficultySchema,
  length: z.number().min(5).max(30),
  seed: z.number().optional(),
  locale: LocaleSchema.default('en')
});

// Quiz Grading Schema
export const QuizGradeItemSchema = z.object({
  qid: z.string(),
  user_answer_index: z.number().min(0).max(3),
  is_correct: z.boolean(),
  correct_index: z.number().min(0).max(3),
  explanation: z.object({
    en: z.string(),
    vi: z.string().optional()
  }),
  remedial_tip: z.string()
});

export const QuizGradeSchema = z.object({
  quiz_id: z.string(),
  score: z.object({
    correct: z.number(),
    total: z.number(),
    percent: z.number().min(0).max(100)
  }),
  items: z.array(QuizGradeItemSchema),
  review_suggestions: z.array(z.string())
});

// Quiz Grading Request
export const QuizGradeRequestSchema = z.object({
  quiz_session_id: z.string().uuid().optional(),
  quiz_json: QuizSchema.optional(),
  user_answers: z.array(z.number().min(0).max(3)),
  locale: LocaleSchema.default('en')
});

// Tense Card Schema
export const TenseCardSchema = z.object({
  tense_id: TenseIdSchema,
  name: z.string(),
  forms: z.object({
    affirmative: z.string(),
    negative: z.string(),
    question: z.string()
  }),
  usage_rules: z.array(z.string()),
  time_markers: z.array(z.string()),
  pitfalls: z.array(z.string()),
  minimal_pairs: z.array(z.string()),
  examples: z.object({
    good: z.array(z.string()),
    contrast: z.array(z.string())
  })
});

// Database types
export interface User {
  id: string;
  email: string;
  locale: Locale;
  display_name?: string;
  opt_out_leaderboard?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  display_name: string;
  locale: Locale;
  opt_out_leaderboard: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuizSession {
  id: string;
  user_id: string;
  quiz_json: z.infer<typeof QuizSchema>;
  created_at: string;
}

export interface Result {
  id: string;
  quiz_session_id: string;
  user_id: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  percent: number;
  breakdown_json: z.infer<typeof QuizGradeSchema>;
  created_at: string;
}

export interface MistakeEvent {
  id: string;
  user_id: string;
  qid: string;
  concept_tag: string;
  created_at: string;
}

export interface TenseRecord {
  id: TenseId;
  name: string;
  card_json: z.infer<typeof TenseCardSchema>;
  created_at: string;
  updated_at: string;
}

// Export inferred types
export type Quiz = z.infer<typeof QuizSchema>;
export type QuizItem = z.infer<typeof QuizItemSchema>;
export type QuizGrade = z.infer<typeof QuizGradeSchema>;
export type QuizGradeItem = z.infer<typeof QuizGradeItemSchema>;
export type TenseCard = z.infer<typeof TenseCardSchema>;
export type QuizGenerateRequest = z.infer<typeof QuizGenerateRequestSchema>;
export type QuizGradeRequest = z.infer<typeof QuizGradeRequestSchema>;
