'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { QuizGradeItem, QuizItem } from '@/types';
import { useLocale } from './LocaleProvider';
import { useTranslation } from '@/lib/i18n';

interface ExplanationAccordionProps {
  items: QuizGradeItem[];
  questions: QuizItem[];
  userAnswers: number[];
}

export function ExplanationAccordion({ 
  items, 
  questions,
  userAnswers 
}: ExplanationAccordionProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const toggleExpanded = (qid: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(qid)) {
      newExpanded.delete(qid);
    } else {
      newExpanded.add(qid);
    }
    setExpandedItems(newExpanded);
  };

  const expandAll = () => {
    setExpandedItems(new Set(items.map(item => item.qid)));
  };

  const collapseAll = () => {
    setExpandedItems(new Set());
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          {t('detailedBreakdown')}
        </h2>
        <div className="space-x-2">
          <button
            onClick={expandAll}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Expand All
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={collapseAll}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Accordion Items */}
      <div className="space-y-3">
        {items.map((item, index) => {
          const question = questions.find(q => q.qid === item.qid);
          const isExpanded = expandedItems.has(item.qid);
          const userAnswer = userAnswers[index];

          if (!question) return null;

          return (
            <div
              key={item.qid}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Header */}
              <button
                onClick={() => toggleExpanded(item.qid)}
                className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                      item.is_correct ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  >
                    {item.is_correct ? '✓' : '✗'}
                  </div>
                  <span className="font-medium text-gray-900">
                    Question {index + 1}
                  </span>
                  <span className="text-sm text-gray-600 truncate max-w-md">
                    {question.stem}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </button>

              {/* Content */}
              {isExpanded && (
                <div className="p-4 bg-white space-y-4">
                  {/* Question */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Question:</h4>
                    {question.context && (
                      <div className="p-3 bg-gray-50 rounded mb-2">
                        <p className="text-sm text-gray-700 italic">
                          {question.context}
                        </p>
                      </div>
                    )}
                    <p className="text-gray-700">{question.stem}</p>
                  </div>

                  {/* Options */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Options:</h4>
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`p-2 rounded-lg border ${
                            optionIndex === item.correct_index
                              ? 'border-green-300 bg-green-50'
                              : optionIndex === userAnswer && !item.is_correct
                              ? 'border-red-300 bg-red-50'
                              : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            <span>{option}</span>
                            {optionIndex === item.correct_index && (
                              <span className="text-green-600 text-sm">✓ Correct</span>
                            )}
                            {optionIndex === userAnswer && userAnswer !== item.correct_index && (
                              <span className="text-red-600 text-sm">✗ Your answer</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Explanation */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      {t('explanation')}:
                    </h4>
                    <div className="space-y-2">
                      <p className="text-gray-700">{item.explanation.en}</p>
                      {item.explanation.vi && locale === 'vi' && (
                        <p className="text-gray-600 text-sm italic">
                          {item.explanation.vi}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Remedial Tip */}
                  {!item.is_correct && item.remedial_tip && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-1">
                        💡 {t('remedialTip')}:
                      </h4>
                      <p className="text-blue-800 text-sm">{item.remedial_tip}</p>
                    </div>
                  )}

                  {/* Concept Tags */}
                  {question.concept_tags.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Topics:</h4>
                      <div className="flex flex-wrap gap-1">
                        {question.concept_tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
