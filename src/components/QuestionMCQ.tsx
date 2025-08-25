'use client';

import { useState } from 'react';
import { QuizItem, QuizGradeItem } from '@/types';
import { useLocale } from './LocaleProvider';
import { useTranslation } from '@/lib/i18n';
import { Flag } from 'lucide-react';

interface QuestionMCQProps {
  question: QuizItem;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer?: number;
  onAnswerSelect: (answerIndex: number) => void;
  gradeResult?: QuizGradeItem;
  showResults?: boolean;
  onFlag?: () => void;
  isFlagged?: boolean;
}

export function QuestionMCQ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswerSelect,
  gradeResult,
  showResults = false,
  onFlag,
  isFlagged = false,
}: QuestionMCQProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const getOptionClassName = (optionIndex: number) => {
    let baseClass = 'quiz-option';
    
    if (showResults && gradeResult) {
      if (optionIndex === gradeResult.correct_index) {
        baseClass += ' correct';
      } else if (optionIndex === selectedAnswer && !gradeResult.is_correct) {
        baseClass += ' incorrect';
      }
    } else if (selectedAnswer === optionIndex) {
      baseClass += ' selected';
    }
    
    return baseClass;
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">
            {t('question')} {questionNumber} {t('of')} {totalQuestions}
          </span>
          {onFlag && (
            <button
              onClick={onFlag}
              className={`p-2 rounded-md transition-colors ${
                isFlagged
                  ? 'bg-yellow-100 text-yellow-600'
                  : 'bg-gray-100 text-gray-400 hover:text-gray-600'
              }`}
              title={t('flagForReview')}
            >
              <Flag className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="card mb-6">
        <div className="space-y-4">
          {question.context && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700 italic">{question.context}</p>
            </div>
          )}
          
          <div>
            <h2 className="text-xl font-medium text-gray-900 mb-4">
              {question.stem}
            </h2>
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => !showResults && onAnswerSelect(index)}
            className={getOptionClassName(index)}
            disabled={showResults}
          >
            <div className="flex items-center">
              <span className="w-8 h-8 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center mr-3 text-sm font-medium">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="text-left">{option}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Results Explanation */}
      {showResults && gradeResult && (
        <div className="card animate-slide-up">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                  gradeResult.is_correct ? 'bg-green-500' : 'bg-red-500'
                }`}
              >
                {gradeResult.is_correct ? '✓' : '✗'}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 mb-2">
                  {gradeResult.is_correct ? 'Correct!' : 'Incorrect'}
                </h3>
                <div className="space-y-2">
                  <p className="text-gray-700">{gradeResult.explanation.en}</p>
                  {gradeResult.explanation.vi && locale === 'vi' && (
                    <p className="text-gray-600 text-sm italic">
                      {gradeResult.explanation.vi}
                    </p>
                  )}
                </div>
                {!gradeResult.is_correct && gradeResult.remedial_tip && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>💡 {t('remedialTip')}:</strong> {gradeResult.remedial_tip}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Concept Tags */}
      {question.concept_tags.length > 0 && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-1">
            {question.concept_tags.map((tag, index) => (
              <span
                key={index}
                className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
