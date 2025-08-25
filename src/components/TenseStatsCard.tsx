'use client';

import { TenseProgress } from '@/types/progress';

interface TenseStatsCardProps {
  data: TenseProgress;
}

export function TenseStatsCard({ data }: TenseStatsCardProps) {
  const { tense_id, attempts, avg_percent } = data;

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return 'text-green-600';
    if (accuracy >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAccuracyBg = (accuracy: number) => {
    if (accuracy >= 80) return 'bg-green-500';
    if (accuracy >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getCardBg = (accuracy: number) => {
    if (accuracy >= 80) return 'bg-green-50';
    if (accuracy >= 60) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  // Format tense name for display (replace underscores with spaces and capitalize)
  const formatTenseName = (tenseId: string) => {
    return tenseId
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div className={`card ${getCardBg(avg_percent)}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium text-gray-900">
          {formatTenseName(tense_id)}
        </h3>
        <span className={`font-bold ${getAccuracyColor(avg_percent)}`}>
          {avg_percent.toFixed(1)}%
        </span>
      </div>
      <div className="flex items-center space-x-3 mb-2">
        <div className="flex-1 bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${getAccuracyBg(avg_percent)}`}
            style={{ width: `${avg_percent}%` }}
          />
        </div>
      </div>
      <div className="text-sm text-gray-600">
        {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
      </div>
    </div>
  );
}
