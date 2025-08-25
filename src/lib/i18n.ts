import { Locale } from '@/types';

export const translations = {
  en: {
    // Navigation
    home: 'Home',
    learn: 'Learn',
    practice: 'Practice',
    progress: 'Progress',
    ask: 'Ask AI',
    
    // Home page
    welcomeTitle: 'Welcome to GrammarLab',
    welcomeSubtitle: 'Master the 12 English tenses with interactive learning',
    getStarted: 'Get Started',
    learnTenses: 'Learn Tenses',
    practiceNow: 'Practice Now',
    
    // Learn page
    allTenses: 'All 12 Tenses',
    tenseDescription: 'Master this tense step by step',
    practiceThisTense: 'Practice This Tense',
    
    // Practice page
    quickQuiz: 'Quick Quiz',
    chooseTopics: 'Choose Topics',
    chooseLength: 'Question Count',
    chooseDifficulty: 'Difficulty Level',
    startQuiz: 'Start Quiz',
    myWeakSpots: 'My Weak Spots',
    practiceWeakSpots: 'Practice Weak Spots',
    
    // Quiz interface
    question: 'Question',
    of: 'of',
    next: 'Next',
    previous: 'Previous',
    submit: 'Submit Quiz',
    flagForReview: 'Flag for Review',
    
    // Results
    quizResults: 'Quiz Results',
    yourScore: 'Your Score',
    correct: 'Correct',
    incorrect: 'Incorrect',
    percentage: 'Percentage',
    detailedBreakdown: 'Detailed Breakdown',
    explanation: 'Explanation',
    remedialTip: 'Tip',
    
    // Tense names
    present_simple: 'Present Simple',
    present_continuous: 'Present Continuous',
    present_perfect: 'Present Perfect',
    present_perfect_continuous: 'Present Perfect Continuous',
    past_simple: 'Past Simple',
    past_continuous: 'Past Continuous',
    past_perfect: 'Past Perfect',
    past_perfect_continuous: 'Past Perfect Continuous',
    future_simple: 'Future Simple',
    future_continuous: 'Future Continuous',
    future_perfect: 'Future Perfect',
    future_perfect_continuous: 'Future Perfect Continuous',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    tryAgain: 'Try Again',
    back: 'Back',
    continue: 'Continue',
  },
  vi: {
    // Navigation
    home: 'Trang chủ',
    learn: 'Học',
    practice: 'Luyện tập',
    progress: 'Tiến độ',
    ask: 'Hỏi AI',
    
    // Home page
    welcomeTitle: 'Chào mừng đến với GrammarLab',
    welcomeSubtitle: 'Thành thạo 12 thì tiếng Anh với học tập tương tác',
    getStarted: 'Bắt đầu',
    learnTenses: 'Học các thì',
    practiceNow: 'Luyện tập ngay',
    
    // Learn page
    allTenses: 'Tất cả 12 thì',
    tenseDescription: 'Thành thạo thì này từng bước',
    practiceThisTense: 'Luyện tập thì này',
    
    // Practice page
    quickQuiz: 'Quiz nhanh',
    chooseTopics: 'Chọn chủ đề',
    chooseLength: 'Số câu hỏi',
    chooseDifficulty: 'Mức độ khó',
    startQuiz: 'Bắt đầu Quiz',
    myWeakSpots: 'Điểm yếu của tôi',
    practiceWeakSpots: 'Luyện tập điểm yếu',
    
    // Quiz interface
    question: 'Câu hỏi',
    of: 'trên',
    next: 'Tiếp theo',
    previous: 'Trở về',
    submit: 'Nộp bài',
    flagForReview: 'Đánh dấu để xem lại',
    
    // Results
    quizResults: 'Kết quả Quiz',
    yourScore: 'Điểm của bạn',
    correct: 'Đúng',
    incorrect: 'Sai',
    percentage: 'Phần trăm',
    detailedBreakdown: 'Phân tích chi tiết',
    explanation: 'Giải thích',
    remedialTip: 'Mẹo',
    
    // Tense names
    present_simple: 'Hiện tại đơn',
    present_continuous: 'Hiện tại tiếp diễn',
    present_perfect: 'Hiện tại hoàn thành',
    present_perfect_continuous: 'Hiện tại hoàn thành tiếp diễn',
    past_simple: 'Quá khứ đơn',
    past_continuous: 'Quá khứ tiếp diễn',
    past_perfect: 'Quá khứ hoàn thành',
    past_perfect_continuous: 'Quá khứ hoàn thành tiếp diễn',
    future_simple: 'Tương lai đơn',
    future_continuous: 'Tương lai tiếp diễn',
    future_perfect: 'Tương lai hoàn thành',
    future_perfect_continuous: 'Tương lai hoàn thành tiếp diễn',
    
    // Common
    loading: 'Đang tải...',
    error: 'Lỗi',
    tryAgain: 'Thử lại',
    back: 'Quay lại',
    continue: 'Tiếp tục',
  }
};

export type TranslationKey = keyof typeof translations.en;

export function useTranslation(locale: Locale = 'en') {
  const t = (key: TranslationKey): string => {
    return translations[locale][key] || translations.en[key] || key;
  };

  return { t, locale };
}

export function getTranslation(key: TranslationKey, locale: Locale = 'en'): string {
  return translations[locale][key] || translations.en[key] || key;
}
