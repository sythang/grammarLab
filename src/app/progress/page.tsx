'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Target, Calendar, Award } from 'lucide-react';
import { useLocale } from '@/components/LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { TimelineChart } from '@/components/TimelineChart';
import { TenseStatsCard } from '@/components/TenseStatsCard';
import { ConceptList } from '@/components/ConceptList';
import { QuizHistoryTable } from '@/components/QuizHistoryTable';
import { ProgressSummary } from '@/types/progress';
import { ResultsResponse } from '@/types/history';
import Link from 'next/link';

export default function ProgressPage() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyLimit] = useState(5);

  // Fetch progress summary data
  const {
    data: progressData,
    isLoading: progressLoading,
    error: progressError
  } = useQuery<ProgressSummary>({
    queryKey: ['progressSummary'],
    queryFn: async () => {
      const response = await fetch('/api/progress/summary');
      if (!response.ok) {
        throw new Error('Failed to fetch progress data');
      }
      return response.json();
    }
  });

  // Fetch quiz history data
  const {
    data: historyData,
    isLoading: historyLoading,
    error: historyError
  } = useQuery<ResultsResponse>({
    queryKey: ['quizHistory', historyPage, historyLimit],
    queryFn: async () => {
      const response = await fetch(`/api/history/results?page=${historyPage}&limit=${historyLimit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch quiz history');
      }
      return response.json();
    }
  });

  const isLoading = progressLoading || historyLoading;
  const hasError = progressError || historyError;

  // Handle pagination for quiz history
  const handlePageChange = (newPage: number) => {
    setHistoryPage(newPage);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-500">
          <p>Failed to load progress data, please retry.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const noProgressData = !progressData || (
    progressData.timeline.length === 0 && 
    progressData.by_tense.length === 0 && 
    progressData.top_concepts.length === 0
  );

  if (noProgressData) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">No progress data available yet.</p>
          <p className="text-gray-500 text-sm mt-2">Take some quizzes to see your progress!</p>
          <Link href="/practice" className="px-4 py-2 btn-primary mt-4 inline-block">
            Take a Quiz
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {t('progress')}
        </h1>
        <p className="text-lg text-gray-600">
          Track your grammar learning journey
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card text-center bg-blue-50">
          <BarChart3 className="h-8 w-8 text-blue-600 mx-auto mb-3" />
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {progressData?.totals.sessions || 0}
          </div>
          <div className="text-gray-600">Quizzes Completed</div>
        </div>

        <div className="card text-center bg-green-50">
          <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-3" />
          <div className="text-3xl font-bold text-green-600 mb-2">
            {progressData?.totals.avg_percent?.toFixed(1) || 0}%
          </div>
          <div className="text-gray-600">Average Score</div>
        </div>

        <div className="card text-center bg-purple-50">
          <Award className="h-8 w-8 text-purple-600 mx-auto mb-3" />
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {progressData?.by_tense.filter(t => t.avg_percent >= 80).length || 0}
          </div>
          <div className="text-gray-600">Strong Areas</div>
        </div>
      </div>

      {/* Performance Timeline */}
      {progressData?.timeline.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Performance Timeline
          </h2>
          <TimelineChart data={progressData.timeline} />
        </div>
      )}

      {/* Performance by Tense */}
      {progressData?.by_tense.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Performance by Tense
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {progressData.by_tense.map((tense) => (
              <TenseStatsCard key={tense.tense_id} data={tense} />
            ))}
          </div>
        </div>
      )}

      {/* Problem Concepts */}
      {progressData?.top_concepts.length > 0 && (
        <ConceptList 
          concepts={progressData.top_concepts}
          title="Top Problem Concepts"
          icon="target"
          showActions={true}
        />
      )}

      {/* Quiz History */}
      {historyData && (
        <QuizHistoryTable
          results={historyData.items}
          totalResults={historyData.total}
          currentPage={historyPage}
          limit={historyLimit}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
