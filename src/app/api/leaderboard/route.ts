import { NextRequest, NextResponse } from "next/server";
import { LeaderboardResponseSchema } from "@/types/leaderboard";
import { createServiceClient } from "@/lib/supabase-server";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const window = searchParams.get("window") || "all";
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    
    // Validate window parameter
    if (!['7d', '30d', '90d', 'all'].includes(window)) {
      return NextResponse.json(
        { error: "Invalid window parameter. Must be '7d', '30d', '90d', or 'all'" },
        { status: 400 }
      );
    }
    
    // Validate inputs
    if (limit < 1 || limit > 500) {
      return NextResponse.json(
        { error: "Limit must be between 1 and 500" },
        { status: 400 }
      );
    }
    
    // Get service role client to bypass RLS for leaderboard
    const supabase = createServiceClient();
    
    // Calculate time condition
    let timeFilter = '';
    const now = new Date();
    if (window === "7d") {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      timeFilter = sevenDaysAgo.toISOString();
    } else if (window === "30d") {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      timeFilter = thirtyDaysAgo.toISOString();
    } else if (window === "90d") {
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      timeFilter = ninetyDaysAgo.toISOString();
    }
    console.log("Time filter:", timeFilter);
    
    // Build query to get leaderboard data with proper joins
    let query = supabase
      .from('results')
      .select(`
        user_id,
        percent,
        created_at
      `);
    
    // Apply time filter if specified
    if (timeFilter) {
      query = query.gte('created_at', timeFilter);
    }
    
    const { data: resultsData, error } = await query;
    
    if (error) {
      console.error("Leaderboard query error:", error);
      return NextResponse.json(
        { error: "Failed to fetch leaderboard data" },
        { status: 500 }
      );
    }


    // Get unique user IDs from results
    const userIds = Array.from(new Set(resultsData?.map((result: any) => result.user_id) || []));

    // Fetch profiles for these users
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, display_name, opt_out_leaderboard')
      .in('id', userIds);
    
    if (profilesError) {
      console.error("Profiles query error:", profilesError);
      return NextResponse.json(
        { error: "Failed to fetch user profiles" },
        { status: 500 }
      );
    }

    // Create a map of user profiles for quick lookup
    const profilesMap = new Map();
    profilesData?.forEach((profile: any) => {
      profilesMap.set(profile.id, profile);
    });
    
    // Process results to calculate user statistics
    const userStatsMap = new Map<string, {
      user_id: string;
      display_name: string;
      opt_out_leaderboard: boolean;
      scores: number[];
      last_result_at: string;
    }>();
    
    resultsData?.forEach((result: any) => {
      const userId = result.user_id;
      const profile = profilesMap.get(userId);
      
      if (!userStatsMap.has(userId)) {
        userStatsMap.set(userId, {
          user_id: userId,
          display_name: profile?.display_name || "Anonymous User",
          opt_out_leaderboard: profile?.opt_out_leaderboard || false,
          scores: [],
          last_result_at: result.created_at
        });
      }
      
      const userStats = userStatsMap.get(userId)!;
      userStats.scores.push(result.percent);
      
      // Keep the most recent result date
      if (new Date(result.created_at) > new Date(userStats.last_result_at)) {
        userStats.last_result_at = result.created_at;
      }
    });
    
    // Calculate averages and create leaderboard entries
    const leaderboardEntries = Array.from(userStatsMap.values())
      .filter(user => !user.opt_out_leaderboard && user.scores.length > 0)
      .map(user => ({
        user_id: user.user_id,
        display_name: user.display_name,
        avg_percent: Math.round((user.scores.reduce((sum, score) => sum + score, 0) / user.scores.length) * 100) / 100,
        attempts: user.scores.length,
        last_result_at: user.last_result_at
      }))
      .sort((a, b) => b.avg_percent - a.avg_percent)
      .slice(0, limit)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));
    
    // Validate with Zod
    const validatedData = LeaderboardResponseSchema.parse({
      window: window,
      rows: leaderboardEntries
    });
    
    return NextResponse.json(validatedData);
  } catch (error) {
    console.error("Leaderboard API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
