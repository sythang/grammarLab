'use client';

import { useState } from 'react';
import { Send, MessageCircle, BookOpen, Lightbulb } from 'lucide-react';
import { useLocale } from '@/components/LocaleProvider';
import { useTranslation } from '@/lib/i18n';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const EXAMPLE_QUESTIONS = [
  "What's the difference between present perfect and past simple?",
  "When do I use 'have been' vs 'has been'?",
  "Can you explain the future continuous tense?",
  "What are the time markers for present perfect?",
  "How do I form questions in past perfect?",
];

export default function AskPage() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hello! I'm your English Grammar AI tutor. I specialize in the 12 basic tenses and can help you understand grammar rules, usage, and common mistakes. What would you like to learn about today?",
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!inputValue.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // Mock AI response for development
      // In production, this would call the OpenAI API
      setTimeout(() => {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: generateMockResponse(userMessage.content),
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, assistantMessage]);
        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: "I'm sorry, I'm having trouble processing your question right now. Please try again later.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      setLoading(false);
    }
  };

  const handleExampleClick = (question: string) => {
    setInputValue(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {t('ask')} AI Grammar Tutor
        </h1>
        <p className="text-lg text-gray-600">
          Get instant answers to your English grammar questions
        </p>
      </div>

      {/* Chat Container */}
      <div className="card h-96 mb-6 overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <div className="text-sm">{message.content}</div>
                <div
                  className={`text-xs mt-1 ${
                    message.type === 'user' ? 'text-primary-200' : 'text-gray-500'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-pulse flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className="text-sm text-gray-500">AI is typing...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="flex space-x-2 mb-6">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me about English grammar..."
          className="flex-1 input resize-none"
          rows={2}
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={!inputValue.trim() || loading}
          className="btn-primary px-4 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

      {/* Example Questions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
          Example Questions
        </h2>
        <div className="grid md:grid-cols-2 gap-3">
          {EXAMPLE_QUESTIONS.map((question, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(question)}
              className="text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-sm text-gray-700"
            >
              {question}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        <div className="card text-center">
          <MessageCircle className="h-8 w-8 text-blue-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">Ask Specific Questions</h3>
          <p className="text-sm text-gray-600">
            Be specific about which tense or grammar rule you need help with
          </p>
        </div>
        
        <div className="card text-center">
          <BookOpen className="h-8 w-8 text-green-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">Get Examples</h3>
          <p className="text-sm text-gray-600">
            Ask for examples to better understand how to use grammar rules
          </p>
        </div>
        
        <div className="card text-center">
          <Lightbulb className="h-8 w-8 text-yellow-600 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">Practice Tips</h3>
          <p className="text-sm text-gray-600">
            Get personalized tips to improve your grammar skills
          </p>
        </div>
      </div>
    </div>
  );
}

// Mock response generator for development
function generateMockResponse(userInput: string): string {
  const input = userInput.toLowerCase();
  
  if (input.includes('present perfect') && input.includes('past simple')) {
    return `Great question! Here's the key difference between Present Perfect and Past Simple:

**Present Perfect** (have/has + past participle):
- Used for actions completed in the past that have relevance to the present
- No specific time mentioned
- Example: "I have visited Paris" (life experience)

**Past Simple** (past tense verb):
- Used for completed actions at a specific time in the past
- Often includes time markers
- Example: "I visited Paris last year" (specific time)

Key tip: If you can add a specific time (yesterday, last week, in 2020), use Past Simple. If the action affects the present or is a life experience, use Present Perfect.

Would you like more examples or practice questions?`;
  }
  
  if (input.includes('have been') || input.includes('has been')) {
    return `Good question about "have been" vs "has been"!

**Use "have been"** with:
- I, you, we, they
- Example: "I have been working here for 2 years"
- Example: "They have been studying English"

**Use "has been"** with:
- he, she, it
- Example: "She has been living in London since 2020"
- Example: "It has been raining all day"

This is part of the Present Perfect Continuous tense (have/has + been + -ing verb).

Remember: Subject-verb agreement is key! "Have" goes with plural subjects and "I/you", while "has" goes with singular third person (he/she/it).`;
  }
  
  if (input.includes('future continuous')) {
    return `The Future Continuous tense is used to describe actions that will be in progress at a specific time in the future.

**Structure:** will + be + verb-ing

**Uses:**
1. Actions in progress at a specific future time
   - "At 9 PM tomorrow, I will be watching a movie"
2. Future arrangements/plans
   - "We will be meeting next week"
3. Polite inquiries about future plans
   - "Will you be using the car tonight?"

**Time markers:** at this time tomorrow, next week, at 3 PM, while

**Common mistake:** Don't confuse with Future Simple. Future Continuous emphasizes the duration or that the action will be in progress.

Compare:
- "I will call you" (Future Simple - simple action)
- "I will be calling you" (Future Continuous - action in progress)`;
  }
  
  return `Thank you for your question about "${userInput}". 

I'd be happy to help you with that grammar topic! As your AI grammar tutor, I can explain:
- Tense forms and structures
- Usage rules and examples
- Common mistakes to avoid
- Practice exercises

Could you be more specific about what aspect you'd like me to explain? For example:
- How to form the tense
- When to use it
- Difference from other tenses
- Common errors

This will help me give you a more targeted and useful explanation!`;
}
