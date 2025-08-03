import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8080';

async function testAPI() {
  console.log('Testing API endpoints...\n');

  // Test 1: Check if server is running
  try {
    const response = await fetch(`${BASE_URL}/api/auth/test`);
    console.log('✅ Server is running');
  } catch (error) {
    console.log('❌ Server is not running or not accessible');
    console.log('Error:', error.message);
    return;
  }

  // Test 2: Test authentication endpoint
  try {
    const response = await fetch(`${BASE_URL}/api/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpassword'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Authentication endpoint working');
      console.log('Response:', data);
    } else {
      console.log('⚠️ Authentication endpoint responded with status:', response.status);
    }
  } catch (error) {
    console.log('❌ Authentication endpoint error:', error.message);
  }

  // Test 3: Test reports endpoint (without auth)
  try {
    const response = await fetch(`${BASE_URL}/api/reports/income?startDate=2024-01-01&endDate=2024-12-31`);
    if (response.status === 401) {
      console.log('✅ Reports endpoint requires authentication (expected)');
    } else {
      console.log('⚠️ Reports endpoint responded with status:', response.status);
    }
  } catch (error) {
    console.log('❌ Reports endpoint error:', error.message);
  }

  console.log('\nAPI test completed.');
}

testAPI().catch(console.error); 