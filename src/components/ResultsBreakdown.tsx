'use client';

import Link from 'next/link';
import { QuizGrade } from '@/types';
import { useLocale } from './LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { CheckCircle, XCircle, TrendingUp, Target } from 'lucide-react';

interface ResultsBreakdownProps {
  results: QuizGrade;
  userAnswers: number[];
  onPracticeWeakSpots?: () => void;
}

export function ResultsBreakdown({ 
  results, 
  userAnswers,
  onPracticeWeakSpots 
}: ResultsBreakdownProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100';
    if (percentage >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  // Calculate breakdown by concept tags
  const conceptBreakdown = results.items.reduce((acc, item) => {
    // Find the original question to get concept tags
    const questionIndex = results.items.indexOf(item);
    // This would normally come from the original quiz data
    // For now, we'll use a placeholder
    const conceptTags = ['grammar']; // Placeholder
    
    conceptTags.forEach(tag => {
      if (!acc[tag]) {
        acc[tag] = { correct: 0, total: 0 };
      }
      acc[tag].total++;
      if (item.is_correct) {
        acc[tag].correct++;
      }
    });
    
    return acc;
  }, {} as Record<string, { correct: number; total: number }>);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {t('quizResults')}
        </h1>
        <p className="text-lg text-gray-600">
          {t('yourScore')}
        </p>
      </div>

      {/* Score Overview */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className={`card text-center ${getScoreBgColor(results.score.percent)}`}>
          <div className={`text-4xl font-bold mb-2 ${getScoreColor(results.score.percent)}`}>
            {results.score.percent}%
          </div>
          <div className="text-gray-600">{t('percentage')}</div>
        </div>

        <div className="card text-center bg-green-100">
          <div className="flex items-center justify-center mb-2">
            <CheckCircle className="h-8 w-8 text-green-600 mr-2" />
            <span className="text-4xl font-bold text-green-600">
              {results.score.correct}
            </span>
          </div>
          <div className="text-gray-600">{t('correct')}</div>
        </div>

        <div className="card text-center bg-red-100">
          <div className="flex items-center justify-center mb-2">
            <XCircle className="h-8 w-8 text-red-600 mr-2" />
            <span className="text-4xl font-bold text-red-600">
              {results.score.total - results.score.correct}
            </span>
          </div>
          <div className="text-gray-600">{t('incorrect')}</div>
        </div>
      </div>

      {/* Performance Message */}
      <div className="card text-center">
        {results.score.percent >= 80 && (
          <div className="text-green-700">
            <TrendingUp className="h-8 w-8 mx-auto mb-2" />
            <h3 className="font-semibold mb-2">Excellent Work!</h3>
            <p>You have a strong understanding of these grammar concepts.</p>
          </div>
        )}
        {results.score.percent >= 60 && results.score.percent < 80 && (
          <div className="text-yellow-700">
            <Target className="h-8 w-8 mx-auto mb-2" />
            <h3 className="font-semibold mb-2">Good Progress!</h3>
            <p>You're on the right track. Review the concepts below for improvement.</p>
          </div>
        )}
        {results.score.percent < 60 && (
          <div className="text-red-700">
            <Target className="h-8 w-8 mx-auto mb-2" />
            <h3 className="font-semibold mb-2">Keep Practicing!</h3>
            <p>Focus on the areas below to strengthen your grammar skills.</p>
          </div>
        )}
      </div>

      {/* Concept Breakdown */}
      {Object.keys(conceptBreakdown).length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Performance by Topic
          </h2>
          <div className="space-y-3">
            {Object.entries(conceptBreakdown).map(([concept, stats]) => {
              const percentage = Math.round((stats.correct / stats.total) * 100);
              return (
                <div key={concept} className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 capitalize">
                    {concept.replace(/_/g, ' ')}
                  </span>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600">
                      {stats.correct}/{stats.total}
                    </span>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          percentage >= 80
                            ? 'bg-green-500'
                            : percentage >= 60
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${getScoreColor(percentage)}`}>
                      {percentage}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Review Suggestions */}
      {results.review_suggestions.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recommended Review Topics
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {results.review_suggestions.map((suggestion, index) => (
              <span
                key={index}
                className="inline-block px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
              >
                {suggestion.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
          {onPracticeWeakSpots && (
            <button
              onClick={onPracticeWeakSpots}
              className="btn-primary"
            >
              {t('practiceWeakSpots')}
            </button>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/practice" className="px-4 py-2 btn-primary">
          Take Another Quiz
        </Link>
        <Link href="/learn" className="px-4 py-2 btn-outline">
          Review Lessons
        </Link>
        <Link href="/progress" className="px-4 py-2 btn-outline">
          View Progress
        </Link>
      </div>
    </div>
  );
}
