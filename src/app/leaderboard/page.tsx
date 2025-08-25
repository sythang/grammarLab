'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Award, Users, Calendar } from 'lucide-react';
import { useLocale } from '@/components/LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { LeaderboardResponse, LeaderboardWindow } from '@/types/leaderboard';
import { createClient } from '@/lib/supabase-browser';
import Link from 'next/link';

export default function LeaderboardPage() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [selectedWindow, setSelectedWindow] = useState<LeaderboardWindow>('30d');
  const supabase = createClient();

  const { data, isLoading, error } = useQuery<LeaderboardResponse>({
    queryKey: ['leaderboard', selectedWindow],
    queryFn: async () => {
      const response = await fetch(`/api/leaderboard?window=${selectedWindow}`);
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard data');
      }
      return response.json();
    }
  });

  const handleWindowChange = (window: LeaderboardWindow) => {
    setSelectedWindow(window);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="h-8 bg-gray-200 rounded w-96"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-500">
          <p>Failed to load leaderboard data, please retry.</p>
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          <span className="flex items-center justify-center">
            <Award className="h-8 w-8 text-yellow-500 mr-3" />
            Leaderboard
          </span>
        </h1>
        <p className="text-lg text-gray-600">
          See how you rank among other GrammarLab learners
        </p>
      </div>

      {/* Time window selection */}
      <div className="flex justify-center space-x-4 my-6">
        {(['7d', '30d', '90d', 'all'] as const).map((window) => (
          <button
            key={window}
            onClick={() => handleWindowChange(window)}
            className={`px-4 py-2 rounded-md transition-colors ${
              selectedWindow === window
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {window === '7d' && 'Last 7 Days'}
            {window === '30d' && 'Last 30 Days'}
            {window === '90d' && 'Last 90 Days'}
            {window === 'all' && 'All Time'}
          </button>
        ))}
      </div>

      {/* Leaderboard table */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <Users className="h-5 w-5 text-primary-600 mr-2" />
          Top Performers
        </h2>

        {data && data.rows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quizzes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Activity
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.rows.map((entry) => (
                  <tr key={entry.user_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full 
                          ${entry.rank <= 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-700'}`}>
                          {entry.rank <= 3 ? (
                            <Award className="h-4 w-4" />
                          ) : (
                            entry.rank
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {entry.display_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">
                        {entry.avg_percent.toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {entry.attempts}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                        {new Date(entry.last_result_at).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No leaderboard data available yet.</p>
            <p className="text-gray-500 text-sm mt-2">
              Complete more quizzes to see rankings!
            </p>
            <Link href="/practice" className="px-4 py-2 btn-primary mt-4 inline-block">
              Take a Quiz
            </Link>
          </div>
        )}
      </div>

      {/* How the leaderboard works */}
      <div className="card bg-blue-50">
        <h3 className="font-semibold text-blue-900 mb-3">📊 How the Leaderboard Works</h3>
        <ul className="space-y-2 text-blue-800 text-sm">
          <li>• Rankings are based on average quiz scores</li>
          <li>• You need at least 3 completed quizzes to be ranked</li>
          <li>• Your display name is shown publicly (change in profile settings)</li>
          <li>• You can opt out of the leaderboard in your profile settings</li>
        </ul>
      </div>
    </div>
  );
}
