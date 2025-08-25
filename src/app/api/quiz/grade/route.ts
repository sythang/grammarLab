import { NextRequest, NextResponse } from 'next/server';
import { QuizGradeRequestSchema } from '@/types';
import { gradeQuiz, rateLimiter } from '@/lib/ai';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import type { Database } from '@/types/supabase';

export async function POST(request: NextRequest) {
  try {
    // Check rate limiting
    const ip = request.ip || 'unknown';
    const isAllowed = rateLimiter.isAllowed(ip);
    
    if (!isAllowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    // Get user session
    const supabase = createRouteHandlerClient<Database>({ cookies });
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    
    if (authError || !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request
    const body = await request.json();
    const validatedRequest = QuizGradeRequestSchema.parse(body);

    // Get quiz data
    let quizJson = validatedRequest.quiz_json;
    const { quiz_session_id } = validatedRequest;

    // If no quiz_json provided, try to fetch from database
    if (!quizJson && quiz_session_id) {
      const { data: quizSession, error } = await supabase
        .from('quiz_sessions')
        .select('quiz_json')
        .eq('id', quiz_session_id)
        .eq('user_id', session.user.id)
        .single();
        
      if (error) {
        console.error('Error fetching quiz session:', error);
      } else if (quizSession) {
        quizJson = (quizSession as any).quiz_json;
      }
    }

    if (!quizJson) {
      return NextResponse.json(
        { error: 'Quiz data not found' },
        { status: 404 }
      );
    }

    // Grade the quiz
    const gradeResult = await gradeQuiz({
      quiz_json: quizJson,
      user_answers: validatedRequest.user_answers,
      locale: validatedRequest.locale
    });
    
    // Calculate metrics
    const totalQuestions = quizJson.items.length;
    const correctAnswers = gradeResult.score.correct;
    const percent = gradeResult.score.percent;
    
    // Enhanced breakdown with concept_tags
    const enrichedItems = gradeResult.items.map((item: any, index: number) => {
      const matchingQuizItem = quizJson!.items.find((q: any) => q.qid === item.qid) || quizJson!.items[index];
      
      if (!(item as any).concept_tags && matchingQuizItem) {
        return {
          ...item,
          concept_tags: matchingQuizItem.concept_tags
        };
      }
      return item;
    });
    
    // Update the breakdown with enriched items
    const enrichedBreakdown = {
      ...gradeResult,
      items: enrichedItems
    };

    // Save result to database if user is authenticated
    if (session?.user?.id) {
      try {
        // Ensure user profile exists
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', session.user.id)
          .single();

        if (!profile) {
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: session.user.id,
              locale: validatedRequest.locale,
              display_name: session.user.email?.split('@')[0] || 'User'
            } as any);
          
          if (insertError) {
            console.error('Error creating profile:', insertError);
          }
        }

        // Ensure quiz session exists
        let sessionId = quiz_session_id;
        if (!sessionId) {
          const { data: newSession, error: sessionError } = await supabase
            .from('quiz_sessions')
            .insert({
              user_id: session.user.id,
              quiz_json: quizJson
            } as any)
            .select('id')
            .single();
            
          if (sessionError) {
            console.error('Error creating quiz session:', sessionError);
          } else {
            sessionId = (newSession as any)?.id;
          }
        }

        if (sessionId) {
          // Save result
          const { data: resultData, error: resultError } = await supabase
            .from('results')
            .insert({
              quiz_session_id: sessionId,
              user_id: session.user.id,
              score: gradeResult.score.correct,
              total_questions: gradeResult.score.total,
              correct_answers: gradeResult.score.correct,
              percent: gradeResult.score.percent,
              breakdown_json: enrichedBreakdown
            } as any)
            .select('id')
            .single();

          if (resultError) {
            console.error('Error saving quiz result:', resultError);
          }

          // Save mistake events for wrong answers
          const mistakeEvents = gradeResult.items
            .map((item: any, index: number) => {
              if (!item.is_correct) {
                const matchingQuizItem = quizJson!.items.find((q: any) => q.qid === item.qid) ||
                                         quizJson!.items[quizJson!.items.findIndex((q: any) => q.qid === item.qid)];
                
                if (matchingQuizItem && matchingQuizItem.concept_tags) {
                  return matchingQuizItem.concept_tags.map((tag: any) => ({
                    user_id: session.user.id,
                    qid: item.qid,
                    concept_tag: tag
                  }));
                }
              }
              return null;
            })
            .filter(Boolean)
            .flat();

          if (mistakeEvents.length > 0) {
            const { error: mistakeError } = await supabase
              .from('mistake_events')
              .insert(mistakeEvents as any);

            if (mistakeError) {
              console.error('Error saving mistake events:', mistakeError);
            }
          }
        }
      } catch (dbError) {
        console.error('Database operation error:', dbError);
        // Continue even if database operations fail
      }
    }

    return NextResponse.json(enrichedBreakdown);

  } catch (error) {
    console.error('Quiz grading error:', error);
    
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to grade quiz' },
      { status: 500 }
    );
  }
}
