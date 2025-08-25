// Sample quiz data for testing and development
export const sampleQuiz = {
  "quiz_id": "quiz_001",
  "meta": {
    "topics": ["present_simple", "present_continuous"],
    "difficulty": 3,
    "length": 5,
    "seed": 12345
  },
  "items": [
    {
      "qid": "q1",
      "type": "mcq",
      "stem": "She _____ to work by bus every day.",
      "context": "Daily routine",
      "options": [
        "goes",
        "is going", 
        "go",
        "going"
      ],
      "answer_index": 0,
      "concept_tags": ["present_simple", "subject_verb_agreement"],
      "explanation_key": "present_simple_habit"
    },
    {
      "qid": "q2", 
      "type": "mcq",
      "stem": "Look! It _____ heavily outside.",
      "context": "Current situation",
      "options": [
        "rains",
        "is raining",
        "rain", 
        "rained"
      ],
      "answer_index": 1,
      "concept_tags": ["present_continuous", "current_action"],
      "explanation_key": "present_continuous_now"
    },
    {
      "qid": "q3",
      "type": "mcq", 
      "stem": "Water _____ at 100 degrees Celsius.",
      "context": "Scientific fact",
      "options": [
        "is boiling",
        "boil",
        "boils",
        "boiled"
      ],
      "answer_index": 2,
      "concept_tags": ["present_simple", "general_truth"],
      "explanation_key": "present_simple_fact"
    },
    {
      "qid": "q4",
      "type": "mcq",
      "stem": "I _____ a book at the moment.",
      "context": "Current activity", 
      "options": [
        "read",
        "reads",
        "am reading",
        "have read"
      ],
      "answer_index": 2,
      "concept_tags": ["present_continuous", "temporary_action"],
      "explanation_key": "present_continuous_temporary"
    },
    {
      "qid": "q5",
      "type": "mcq",
      "stem": "He usually _____ coffee in the morning.",
      "context": "Habit",
      "options": [
        "is drinking",
        "drinks", 
        "drink",
        "drinking"
      ],
      "answer_index": 1,
      "concept_tags": ["present_simple", "habit"],
      "explanation_key": "present_simple_routine"
    }
  ]
};

export const sampleGradeResult = {
  "quiz_id": "quiz_001",
  "score": {
    "correct": 4,
    "total": 5,
    "percent": 80
  },
  "items": [
    {
      "qid": "q1",
      "user_answer_index": 0,
      "is_correct": true,
      "correct_index": 0,
      "explanation": {
        "en": "Correct! 'Goes' is the present simple form for third person singular (she). We use present simple for daily habits and routines.",
        "vi": "Đúng! 'Goes' là dạng hiện tại đơn cho ngôi thứ ba số ít (she). Chúng ta dùng hiện tại đơn cho thói quen hàng ngày."
      },
      "remedial_tip": "Remember to add -s/-es to verbs with he/she/it in present simple."
    },
    {
      "qid": "q2", 
      "user_answer_index": 1,
      "is_correct": true,
      "correct_index": 1,
      "explanation": {
        "en": "Correct! 'Is raining' is present continuous, used for actions happening right now. The word 'Look!' indicates something happening at this moment.",
        "vi": "Đúng! 'Is raining' là hiện tại tiếp diễn, dùng cho hành động đang xảy ra ngay lúc này. Từ 'Look!' chỉ ra điều gì đó đang xảy ra."
      },
      "remedial_tip": "Use present continuous for actions happening now, often with time markers like 'now', 'at the moment', 'Look!'."
    },
    {
      "qid": "q3",
      "user_answer_index": 2,
      "is_correct": true, 
      "correct_index": 2,
      "explanation": {
        "en": "Correct! 'Boils' is present simple used for scientific facts and general truths that are always true.",
        "vi": "Đúng! 'Boils' là hiện tại đơn dùng cho sự thật khoa học và chân lý chung luôn đúng."
      },
      "remedial_tip": "Use present simple for facts, general truths, and scientific laws."
    },
    {
      "qid": "q4",
      "user_answer_index": 0,
      "is_correct": false,
      "correct_index": 2,
      "explanation": {
        "en": "Incorrect. The correct answer is 'am reading'. We use present continuous for temporary actions happening at the moment, indicated by 'at the moment'.",
        "vi": "Sai. Đáp án đúng là 'am reading'. Chúng ta dùng hiện tại tiếp diễn cho hành động tạm thời đang xảy ra, được chỉ ra bởi 'at the moment'."
      },
      "remedial_tip": "Pay attention to time markers like 'at the moment', 'now', 'currently' - they signal present continuous."
    },
    {
      "qid": "q5",
      "user_answer_index": 1,
      "is_correct": true,
      "correct_index": 1, 
      "explanation": {
        "en": "Correct! 'Drinks' is present simple used for habits and routines. The word 'usually' is a frequency adverb that indicates a habit.",
        "vi": "Đúng! 'Drinks' là hiện tại đơn dùng cho thói quen và hoạt động thường xuyên. Từ 'usually' là trạng từ tần suất chỉ thói quen."
      },
      "remedial_tip": "Frequency adverbs (always, usually, often, sometimes, never) are strong indicators of present simple tense."
    }
  ],
  "review_suggestions": ["present_continuous", "time_markers"]
};
