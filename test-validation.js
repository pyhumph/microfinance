#!/usr/bin/env node

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8080';

async function testValidationMessages() {
  console.log('🧪 Testing Improved Validation Messages...\n');

  // Test 1: Weak password
  console.log('1. Testing Weak Password...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: '123',
        fullName: 'Test User'
      })
    });
    
    const data = await response.json();
    console.log('Response Status:', response.status);
    console.log('Error Message:');
    console.log(data.message);
    
    if (data.fieldErrors) {
      console.log('\nField-specific errors:');
      Object.keys(data.fieldErrors).forEach(field => {
        console.log(`${field}:`, data.fieldErrors[field]);
      });
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }

  console.log('\n' + '='.repeat(50));

  // Test 2: Missing required fields
  console.log('\n2. Testing Missing Required Fields...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'invalid-email',
        password: '',
        fullName: ''
      })
    });
    
    const data = await response.json();
    console.log('Response Status:', response.status);
    console.log('Error Message:');
    console.log(data.message);
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }

  console.log('\n' + '='.repeat(50));

  // Test 3: Valid data (should work)
  console.log('\n3. Testing Valid Data...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'SecurePass123!',
        fullName: 'Test User'
      })
    });
    
    const data = await response.json();
    console.log('Response Status:', response.status);
    console.log('Response:', data.message || 'Success');
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

testValidationMessages(); 