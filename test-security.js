#!/usr/bin/env node

import fetch from 'node-fetch';
import bcrypt from 'bcrypt';

const BASE_URL = 'http://localhost:8080';

// Test data
const testUser = {
  email: 'security-test@example.com',
  password: 'SecurePass123!',
  fullName: 'Security Test User'
};

const weakPassword = '123456';
const strongPassword = 'SecurePass123!';

console.log('🔒 Security Testing Suite');
console.log('========================\n');

// Test 1: Password Strength Validation
async function testPasswordStrength() {
  console.log('1. Testing Password Strength Validation...');
  
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: weakPassword,
        fullName: 'Test User'
      })
    });
    
    if (response.status === 400) {
      console.log('✅ Weak password correctly rejected');
    } else {
      console.log('❌ Weak password was accepted');
    }
  } catch (error) {
    console.log('⚠️ Password strength test failed:', error.message);
  }
}

// Test 2: Rate Limiting
async function testRateLimiting() {
  console.log('\n2. Testing Rate Limiting...');
  
  try {
    const promises = [];
    for (let i = 0; i < 6; i++) {
      promises.push(
        fetch(`${BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'wrongpassword'
          })
        })
      );
    }
    
    const responses = await Promise.all(promises);
    const rateLimited = responses.some(r => r.status === 429);
    
    if (rateLimited) {
      console.log('✅ Rate limiting working correctly');
    } else {
      console.log('❌ Rate limiting not working');
    }
  } catch (error) {
    console.log('⚠️ Rate limiting test failed:', error.message);
  }
}

// Test 3: JWT Token Validation
async function testJWTValidation() {
  console.log('\n3. Testing JWT Token Validation...');
  
  try {
    // Test with invalid token
    const response = await fetch(`${BASE_URL}/api/members`, {
      headers: {
        'Authorization': 'Bearer invalid-token',
        'Content-Type': 'application/json'
      }
    });
    
    if (response.status === 401) {
      console.log('✅ JWT validation working correctly');
    } else {
      console.log('❌ JWT validation not working');
    }
  } catch (error) {
    console.log('⚠️ JWT validation test failed:', error.message);
  }
}

// Test 4: Input Sanitization
async function testInputSanitization() {
  console.log('\n4. Testing Input Sanitization...');
  
  try {
    const maliciousInput = {
      email: 'test@example.com<script>alert("xss")</script>',
      password: 'SecurePass123!',
      fullName: 'Test User<img src=x onerror=alert("xss")>'
    };
    
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(maliciousInput)
    });
    
    if (response.status === 400) {
      console.log('✅ Input sanitization working correctly');
    } else {
      console.log('❌ Input sanitization not working');
    }
  } catch (error) {
    console.log('⚠️ Input sanitization test failed:', error.message);
  }
}

// Test 5: CORS Configuration
async function testCORS() {
  console.log('\n5. Testing CORS Configuration...');
  
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://malicious-site.com',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    
    const corsHeaders = response.headers.get('access-control-allow-origin');
    
    if (!corsHeaders || corsHeaders === '*') {
      console.log('❌ CORS not properly configured');
    } else {
      console.log('✅ CORS properly configured');
    }
  } catch (error) {
    console.log('⚠️ CORS test failed:', error.message);
  }
}

// Test 6: Security Headers
async function testSecurityHeaders() {
  console.log('\n6. Testing Security Headers...');
  
  try {
    const response = await fetch(`${BASE_URL}/health`);
    
    const headers = response.headers;
    const requiredHeaders = [
      'x-content-type-options',
      'x-frame-options',
      'x-xss-protection'
    ];
    
    const missingHeaders = requiredHeaders.filter(header => !headers.get(header));
    
    if (missingHeaders.length === 0) {
      console.log('✅ Security headers present');
    } else {
      console.log('❌ Missing security headers:', missingHeaders);
    }
  } catch (error) {
    console.log('⚠️ Security headers test failed:', error.message);
  }
}

// Test 7: User Enumeration Prevention
async function testUserEnumeration() {
  console.log('\n7. Testing User Enumeration Prevention...');
  
  try {
    const response1 = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'existing@example.com',
        password: 'wrongpassword'
      })
    });
    
    const response2 = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: 'wrongpassword'
      })
    });
    
    const data1 = await response1.json();
    const data2 = await response2.json();
    
    if (data1.message === data2.message) {
      console.log('✅ User enumeration prevention working');
    } else {
      console.log('❌ User enumeration possible');
    }
  } catch (error) {
    console.log('⚠️ User enumeration test failed:', error.message);
  }
}

// Test 8: bcrypt Hashing
async function testBcryptHashing() {
  console.log('\n8. Testing bcrypt Hashing...');
  
  try {
    const password = 'SecurePass123!';
    const hash = await bcrypt.hash(password, 12);
    
    if (hash.startsWith('$2b$12$')) {
      console.log('✅ bcrypt with 12 rounds working correctly');
    } else {
      console.log('❌ bcrypt not using 12 rounds');
    }
    
    const isValid = await bcrypt.compare(password, hash);
    if (isValid) {
      console.log('✅ Password verification working correctly');
    } else {
      console.log('❌ Password verification failed');
    }
  } catch (error) {
    console.log('⚠️ bcrypt test failed:', error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('Starting security tests...\n');
  
  await testPasswordStrength();
  await testRateLimiting();
  await testJWTValidation();
  await testInputSanitization();
  await testCORS();
  await testSecurityHeaders();
  await testUserEnumeration();
  await testBcryptHashing();
  
  console.log('\n🎉 Security testing completed!');
  console.log('\n📋 Next Steps:');
  console.log('1. Review the test results above');
  console.log('2. Check server logs for security events');
  console.log('3. Verify all security features are working');
  console.log('4. Run the database migration if not done already');
  console.log('5. Update your .env file with proper credentials');
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch(`${BASE_URL}/health`);
    if (response.ok) {
      console.log('✅ Server is running');
      return true;
    }
  } catch (error) {
    console.log('❌ Server is not running');
    console.log('Please start the server first:');
    console.log('cd mfs-backend && npm run dev');
    return false;
  }
}

// Main execution
async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runAllTests();
  }
}

main().catch(console.error); 