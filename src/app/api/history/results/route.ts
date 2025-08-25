import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { ResultsResponseSchema } from '@/types/history';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse pagination parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;

    // Fetch results count
    const { count, error: countError } = await supabase
      .from('results')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', session.user.id);

    if (countError) {
      console.error('Error fetching results count:', countError);
      return NextResponse.json(
        { error: 'Failed to fetch results' },
        { status: 500 }
      );
    }

    // Fetch paginated results
    const { data: results, error } = await supabase
      .from('results')
      .select('id, quiz_session_id, created_at, correct_answers, total_questions, percent')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching results:', error);
      return NextResponse.json(
        { error: 'Failed to fetch results' },
        { status: 500 }
      );
    }

    // Transform data to match schema
    const formattedResults = results.map((result: any) => ({
      result_id: result.id,
      quiz_session_id: result.quiz_session_id,
      created_at: result.created_at,
      correct: result.correct_answers,
      total: result.total_questions,
      percent: result.percent
    }));

    const response = {
      items: formattedResults,
      page,
      limit,
      total: count || 0
    };

    // Validate response
    const validatedResponse = ResultsResponseSchema.parse(response);
    return NextResponse.json(validatedResponse);

  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json(
      { error: 'Failed to fetch results' },
      { status: 500 }
    );
  }
}
