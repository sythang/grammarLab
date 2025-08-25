'use client';

import { ConceptProblem } from '@/types/progress';
import Link from 'next/link';
import { Target, AlertCircle, Clock } from 'lucide-react';

interface ConceptListProps {
  concepts: ConceptProblem[];
  title: string;
  icon?: 'target' | 'alert';
  showActions?: boolean;
}

export function ConceptList({ 
  concepts, 
  title, 
  icon = 'target',
  showActions = false 
}: ConceptListProps) {
  
  // Format concept name for display (replace underscores with spaces and capitalize)
  const formatConceptName = (concept: string) => {
    return concept
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // Format date for display
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  };

  const IconComponent = icon === 'target' ? Target : AlertCircle;
  
  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        <span className="flex items-center">
          <IconComponent className={`h-5 w-5 ${icon === 'target' ? 'text-red-600' : 'text-yellow-600'} mr-2`} />
          {title}
        </span>
      </h2>
      
      {concepts.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-600">No data available yet.</p>
          <p className="text-gray-500 text-sm mt-1">Complete more quizzes to see your progress!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {concepts.map((concept, index) => (
            <div key={concept.concept_tag} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold text-xs">
                  {index + 1}
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {formatConceptName(concept.concept_tag)}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-3">{concept.wrong} {concept.wrong === 1 ? 'mistake' : 'mistakes'}</span>
                    <Clock className="h-3 w-3 mr-1" />
                    <span>{formatDate(concept.last_seen)}</span>
                  </div>
                </div>
              </div>
              
              {showActions && (
                <div className="flex space-x-2">
                  <Link
                    href={`/learn#${concept.concept_tag}`}
                    className="btn-outline text-xs py-1"
                  >
                    Review
                  </Link>
                  <Link
                    href={`/practice?focus=${concept.concept_tag}`}
                    className="btn-primary text-xs py-1"
                  >
                    Practice
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
