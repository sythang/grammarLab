'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle, XCircle, Info } from 'lucide-react';
import Link from 'next/link';
import { ResultDetail } from '@/types/history';

export default function QuizDetailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const resultId = searchParams.get('id');
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());

  // Redirect to progress page if no ID is provided
  useEffect(() => {
    if (!resultId) {
      router.push('/progress');
    }
  }, [resultId, router]);

  const { data: result, isLoading, error } = useQuery<{ result: ResultDetail }>({
    queryKey: ['quizDetail', resultId],
    queryFn: async () => {
      if (!resultId) throw new Error('No result ID provided');
      const response = await fetch(`/api/history/detail?result_id=${resultId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch quiz details');
      }
      return response.json();
    },
    enabled: !!resultId
  });

  const toggleQuestion = (questionId: string) => {
    setExpandedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  // Format date for display
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="h-24 bg-gray-200 rounded"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-500">
          <p>Failed to load quiz details, please retry.</p>
          <Link href="/progress" className="btn-primary mt-4 inline-block">
            Back to Progress
          </Link>
        </div>
      </div>
    );
  }

  const { 
    created_at, 
    percent, 
    correct, 
    total, 
    breakdown_json, 
    quiz_json 
  } = result.result;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with back button */}
      <div className="flex items-center space-x-4">
        <Link href="/progress" className="btn-outline p-2">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Quiz Results
          </h1>
          <p className="text-lg text-gray-600">
            Detailed breakdown of your quiz performance
          </p>
        </div>
      </div>

      {/* Quiz Summary */}
      <div className="card bg-gray-50">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-medium">{formatDate(created_at)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Topics</p>
            <p className="font-medium capitalize">
              {quiz_json.meta?.topics?.map((topic: string) => topic.replace(/_/g, ' ')).join(', ') || 'Mixed Topics'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Score</p>
            <p className="font-bold text-lg text-primary-600">{percent.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Correct Answers</p>
            <p className="font-medium">{correct} / {total}</p>
          </div>
        </div>
      </div>
      
      {/* Questions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Questions & Answers
        </h2>
        
        <div className="space-y-4">
          {breakdown_json.items.map((item, index) => {
            const isExpanded = expandedQuestions.has(item.qid);
            const isCorrect = item.is_correct;
            
            // Find the corresponding question from the quiz_json
            const question = quiz_json.items.find((q: any) => q.qid === item.qid);
            
            return (
              <div 
                key={item.qid} 
                className={`border rounded-lg overflow-hidden ${
                  isCorrect ? 'border-green-200' : 'border-red-200'
                }`}
              >
                <div 
                  className={`p-4 flex justify-between items-center cursor-pointer ${
                    isCorrect ? 'bg-green-50' : 'bg-red-50'
                  }`}
                  onClick={() => toggleQuestion(item.qid)}
                >
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-3 ${
                      isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Question {index + 1}</span>
                      <p className="font-medium">{question?.stem || `Question ${index + 1}`}</p>
                    </div>
                  </div>
                  <div>
                    <Info className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {isExpanded && question && (
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Your Answer:</p>
                        <p className={`font-medium ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                          {question.options[item.user_answer_index]}
                        </p>
                      </div>
                      
                      {!isCorrect && (
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Correct Answer:</p>
                          <p className="font-medium text-green-600">{question.options[item.correct_index]}</p>
                        </div>
                      )}
                      
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Explanation:</p>
                        <p className="text-gray-700">{item.explanation.en}</p>
                      </div>
                      
                      {item.remedial_tip && (
                        <div className="bg-blue-50 p-3 rounded-md">
                          <p className="text-sm font-medium text-blue-800 mb-1">Study Tip:</p>
                          <p className="text-sm text-blue-700">{item.remedial_tip}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Review Suggestions */}
      {breakdown_json.review_suggestions && breakdown_json.review_suggestions.length > 0 && (
        <div className="card bg-blue-50">
          <h3 className="font-semibold text-blue-900 mb-3">💡 Suggested Areas to Review</h3>
          <ul className="space-y-2 text-blue-800">
            {breakdown_json.review_suggestions.map((suggestion: string, index: number) => (
              <li key={index} className="flex items-start">
                <span className="mr-2">•</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/practice"
          className="btn-primary px-8 py-3 text-lg"
        >
          Take Another Quiz
        </Link>
        <Link
          href="/learn"
          className="btn-outline px-8 py-3 text-lg"
        >
          Review Lessons
        </Link>
      </div>
    </div>
  );
}
