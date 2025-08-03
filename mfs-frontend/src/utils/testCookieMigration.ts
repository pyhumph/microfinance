import { 
  getToken, 
  getUser, 
  getUserRole, 
  getUserName, 
  getIsAuthenticated,
  setToken,
  setRefreshToken,
  setUser,
  setUserRole,
  setUserName,
  setIsAuthenticated,
  clearAuthData,
  initializeFromLocalStorage
} from './cookieUtils';

/**
 * Test utility to verify cookie migration functionality
 */
export const testCookieMigration = () => {
  console.log('🧪 Testing Cookie Migration...');
  
  // Test 1: Set test data
  console.log('\n1. Setting test data...');
  setToken('test-access-token');
  setRefreshToken('test-refresh-token');
  setUser({ id: 1, email: 'test@example.com', fullName: 'Test User' });
  setUserRole('admin');
  setUserName('Test User');
  setIsAuthenticated(true);
  
  // Test 2: Verify data is stored
  console.log('\n2. Verifying data storage...');
  const token = getToken();
  const user = getUser();
  const userRole = getUserRole();
  const userName = getUserName();
  const isAuthenticated = getIsAuthenticated();
  
  console.log('Token:', token ? '✅ Stored' : '❌ Missing');
  console.log('User:', user ? '✅ Stored' : '❌ Missing');
  console.log('User Role:', userRole ? '✅ Stored' : '❌ Missing');
  console.log('User Name:', userName ? '✅ Stored' : '❌ Missing');
  console.log('Is Authenticated:', isAuthenticated ? '✅ True' : '❌ False');
  
  // Test 3: Test localStorage migration
  console.log('\n3. Testing localStorage migration...');
  
  // Simulate localStorage data
  localStorage.setItem('token', 'old-token');
  localStorage.setItem('user', JSON.stringify({ id: 2, email: 'old@example.com' }));
  localStorage.setItem('userRole', 'loan-officer');
  localStorage.setItem('userName', 'Old User');
  localStorage.setItem('isAuthenticated', 'true');
  
  // Run migration
  initializeFromLocalStorage();
  
  // Verify migration
  const migratedToken = getToken();
  const migratedUser = getUser();
  const migratedUserRole = getUserRole();
  const migratedUserName = getUserName();
  const migratedIsAuthenticated = getIsAuthenticated();
  
  console.log('Migration Results:');
  console.log('Token migrated:', migratedToken === 'old-token' ? '✅' : '❌');
  console.log('User migrated:', migratedUser?.email === 'old@example.com' ? '✅' : '❌');
  console.log('Role migrated:', migratedUserRole === 'loan-officer' ? '✅' : '❌');
  console.log('Name migrated:', migratedUserName === 'Old User' ? '✅' : '❌');
  console.log('Auth migrated:', migratedIsAuthenticated ? '✅' : '❌');
  
  // Test 4: Test clear functionality
  console.log('\n4. Testing clear functionality...');
  clearAuthData();
  
  const clearedToken = getToken();
  const clearedUser = getUser();
  const clearedUserRole = getUserRole();
  const clearedUserName = getUserName();
  const clearedIsAuthenticated = getIsAuthenticated();
  
  console.log('Data cleared:', 
    !clearedToken && !clearedUser && !clearedUserRole && !clearedUserName && !clearedIsAuthenticated 
      ? '✅ All cleared' 
      : '❌ Some data remains'
  );
  
  // Test 5: Verify localStorage is also cleared
  console.log('\n5. Verifying localStorage cleanup...');
  const localStorageToken = localStorage.getItem('token');
  const localStorageUser = localStorage.getItem('user');
  const localStorageUserRole = localStorage.getItem('userRole');
  const localStorageUserName = localStorage.getItem('userName');
  const localStorageIsAuthenticated = localStorage.getItem('isAuthenticated');
  
  console.log('localStorage cleared:', 
    !localStorageToken && !localStorageUser && !localStorageUserRole && !localStorageUserName && !localStorageIsAuthenticated 
      ? '✅ All cleared' 
      : '❌ Some data remains'
  );
  
  console.log('\n🎉 Cookie migration test completed!');
  
  // Summary
  const allTestsPassed = 
    token && user && userRole && userName && isAuthenticated &&
    migratedToken === 'old-token' &&
    migratedUser?.email === 'old@example.com' &&
    migratedUserRole === 'loan-officer' &&
    migratedUserName === 'Old User' &&
    migratedIsAuthenticated &&
    !clearedToken && !clearedUser && !clearedUserRole && !clearedUserName && !clearedIsAuthenticated &&
    !localStorageToken && !localStorageUser && !localStorageUserRole && !localStorageUserName && !localStorageIsAuthenticated;
  
  console.log('\n📊 Test Summary:', allTestsPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');
  
  return allTestsPassed;
};

/**
 * Test security configuration
 */
export const testSecurityConfig = () => {
  console.log('🔒 Testing Security Configuration...');
  
  // Import security config
  import('../config/security').then(({ SECURITY_CONFIG, validatePassword, validateEmail, sanitizeInput }) => {
    
    // Test password validation
    console.log('\n1. Testing password validation...');
    const weakPassword = '123';
    const strongPassword = 'SecurePass123!';
    
    const weakResult = validatePassword(weakPassword);
    const strongResult = validatePassword(strongPassword);
    
    console.log('Weak password:', weakResult.isValid ? '❌ Should be invalid' : '✅ Correctly rejected');
    console.log('Strong password:', strongResult.isValid ? '✅ Correctly accepted' : '❌ Should be valid');
    
    // Test email validation
    console.log('\n2. Testing email validation...');
    const invalidEmail = 'invalid-email';
    const validEmail = 'test@example.com';
    
    console.log('Invalid email:', validateEmail(invalidEmail) ? '❌ Should be invalid' : '✅ Correctly rejected');
    console.log('Valid email:', validateEmail(validEmail) ? '✅ Correctly accepted' : '❌ Should be valid');
    
    // Test input sanitization
    console.log('\n3. Testing input sanitization...');
    const maliciousInput = '<script>alert("xss")</script>';
    const sanitizedInput = sanitizeInput(maliciousInput);
    
    console.log('Malicious input sanitized:', 
      sanitizedInput.includes('<script>') ? '❌ Still contains script tags' : '✅ Script tags removed'
    );
    
    // Test security config
    console.log('\n4. Testing security configuration...');
    console.log('Password min length:', SECURITY_CONFIG.PASSWORD.MIN_LENGTH === 8 ? '✅' : '❌');
    console.log('Rate limiting attempts:', SECURITY_CONFIG.RATE_LIMITS.LOGIN_ATTEMPTS === 5 ? '✅' : '❌');
    console.log('Session timeout:', SECURITY_CONFIG.SESSION.TIMEOUT === 30 * 60 * 1000 ? '✅' : '❌');
    
    console.log('\n🎉 Security configuration test completed!');
  });
};

// Run tests if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment
  window.testCookieMigration = testCookieMigration;
  window.testSecurityConfig = testSecurityConfig;
  
  console.log('🧪 Test utilities available:');
  console.log('- window.testCookieMigration()');
  console.log('- window.testSecurityConfig()');
} 