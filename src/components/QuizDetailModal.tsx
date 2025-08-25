'use client';

import { useState, useEffect } from 'react';
import { ResultDetail } from '@/types/history';
import { X, Check, X as XMark, ChevronDown, ChevronUp } from 'lucide-react';

interface QuizDetailModalProps {
  resultId: string;
  onClose: () => void;
}

export function QuizDetailModal({ resultId, onClose }: QuizDetailModalProps) {
  const [result, setResult] = useState<ResultDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/history/detail?result_id=${resultId}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch quiz details');
        }
        
        const data = await response.json();
        setResult(data.result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [resultId]);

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

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden">
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-64"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-20 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Error</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="text-red-500">
              {error}
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={onClose} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const { 
    created_at, 
    percent, 
    correct, 
    total, 
    breakdown_json, 
    quiz_json 
  } = result;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Quiz Results</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-8rem)]">
          {/* Quiz Summary */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-2 gap-4">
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
          <h3 className="font-semibold text-gray-900 mb-4">Questions & Answers</h3>
          <div className="space-y-4">
            {breakdown_json.items.map((item, index) => {
              const isExpanded = expandedQuestions.has(item.qid);
              const isCorrect = item.is_correct;
              
              // Find the corresponding question from the quiz_json
              const question = quiz_json.items.find(q => q.qid === item.qid);
              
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
                        {isCorrect ? <Check className="h-4 w-4" /> : <XMark className="h-4 w-4" />}
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Question {index + 1}</span>
                        <p className="font-medium">{question?.stem || `Question ${index + 1}`}</p>
                      </div>
                    </div>
                    <div>
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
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
        
        <div className="border-t p-4 flex justify-end">
          <button onClick={onClose} className="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
