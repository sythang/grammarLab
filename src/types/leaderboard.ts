import { z } from 'zod';

// Leaderboard
export const LeaderboardEntrySchema = z.object({
  rank: z.number().int().positive(),
  user_id: z.string().uuid(),
  display_name: z.string(),
  avg_percent: z.number().min(0).max(100),
  attempts: z.number().int().positive(),
  last_result_at: z.string()
});

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export const LeaderboardWindowSchema = z.enum(['7d', '30d', '90d', 'all']);
export type LeaderboardWindow = z.infer<typeof LeaderboardWindowSchema>;

export const LeaderboardResponseSchema = z.object({
  window: LeaderboardWindowSchema,
  rows: z.array(LeaderboardEntrySchema)
});

export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
