// Test script để kiểm tra API endpoints
async function testAPI() {
  const baseURL = 'http://localhost:3000';
  
  console.log('🧪 Testing GrammarLab API endpoints...\n');
  
  // Test 1: Generate Quiz API
  console.log('1. Testing Quiz Generation API...');
  try {
    const response = await fetch(`${baseURL}/api/quiz/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topics: ['present_simple', 'present_continuous'],
        difficulty: 3,
        length: 5,
        locale: 'en'
      })
    });
    
    if (response.ok) {
      const quiz = await response.json();
      console.log('✅ Quiz Generation: SUCCESS');
      console.log(`   Generated ${quiz.items?.length || 0} questions`);
    } else {
      console.log('❌ Quiz Generation: FAILED');
      console.log(`   Status: ${response.status}`);
      const error = await response.text();
      console.log(`   Error: ${error}`);
    }
  } catch (error) {
    console.log('❌ Quiz Generation: ERROR');
    console.log(`   ${error.message}`);
  }
  
  console.log('');
  
  // Test 2: Tense Card API
  console.log('2. Testing Tense Card API...');
  try {
    const response = await fetch(`${baseURL}/api/learn/tenses/present_simple`);
    
    if (response.ok) {
      const tenseCard = await response.json();
      console.log('✅ Tense Card: SUCCESS');
      console.log(`   Loaded: ${tenseCard.name || 'Unknown'}`);
    } else {
      console.log('❌ Tense Card: FAILED');
      console.log(`   Status: ${response.status}`);
    }
  } catch (error) {
    console.log('❌ Tense Card: ERROR');
    console.log(`   ${error.message}`);
  }
  
  console.log('');
  
  // Test 3: Review Recommendations API
  console.log('3. Testing Review API...');
  try {
    const response = await fetch(`${baseURL}/api/review/recommend`);
    
    if (response.ok) {
      const recommendations = await response.json();
      console.log('✅ Review API: SUCCESS');
      console.log(`   Has weak spots: ${recommendations.hasWeakSpots}`);
    } else {
      console.log('❌ Review API: FAILED');
      console.log(`   Status: ${response.status}`);
    }
  } catch (error) {
    console.log('❌ Review API: ERROR');
    console.log(`   ${error.message}`);
  }
  
  console.log('\n🏁 API Testing Complete!');
}

// Chạy test nếu đang ở browser
if (typeof window !== 'undefined') {
  testAPI();
} else {
  // Export để sử dụng trong Node.js
  module.exports = testAPI;
}
