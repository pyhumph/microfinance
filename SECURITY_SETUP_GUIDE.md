# 🔒 Security Setup Guide - Reycan Microfinance System

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Backend dependencies
cd mfs-backend
npm install express-rate-limit

# Frontend dependencies (if needed)
cd ../mfs-frontend
npm install
```

### 2. Create Environment File
Create a `.env` file in the `mfs-backend` directory:
```env
# Database Configuration
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_HOST=localhost

# JWT Configuration (MINIMUM 32 CHARACTERS)
JWT_SECRET=your_super_secure_jwt_secret_key_here_minimum_32_chars

# Email Configuration
SMTP_USER=your_smtp_email@gmail.com
SMTP_PASS=your_smtp_password

# Server Configuration
PORT=8080
NODE_ENV=development
```

### 3. Run Database Migration
```bash
cd mfs-backend
npm run migrate
```

### 4. Start the System
```bash
# Option 1: Use the startup script
chmod +x start-system.sh
./start-system.sh

# Option 2: Start manually
# Terminal 1 - Backend
cd mfs-backend
npm run dev

# Terminal 2 - Frontend
cd mfs-frontend
npm run dev
```

### 5. Test Security Features
```bash
# Run security tests
node test-security.js
```

## 🔧 Security Features Implemented

### ✅ Password Security
- **bcrypt with 12 rounds** (upgraded from 10)
- **Strong password policy**:
  - Minimum 8 characters, maximum 128
  - Uppercase, lowercase, numbers, special characters
  - No repeated characters or common patterns

### ✅ JWT Security
- **Access tokens**: 1 hour expiry
- **Refresh tokens**: 7 days expiry
- **HS256 algorithm** with strong secret
- **Token rotation** on refresh
- **Database storage** for revocation

### ✅ Rate Limiting
- **Login**: 5 attempts per 15 minutes
- **Registration**: 3 attempts per hour
- **Password reset**: 3 attempts per hour
- **API**: 100 requests per 15 minutes

### ✅ Input Validation & Sanitization
- **express-validator** for all inputs
- **XSS prevention** with input sanitization
- **SQL injection prevention** with parameterized queries

### ✅ Security Headers
- **Helmet.js** for comprehensive headers
- **Content Security Policy (CSP)**
- **X-Frame-Options, X-XSS-Protection, etc.**

### ✅ CORS Configuration
- **Specific origins only** (no wildcards)
- **Proper credentials handling**
- **Method and header restrictions**

### ✅ Account Security
- **Email verification** required
- **Account locking** after 5 failed attempts
- **Password reset** via secure email tokens
- **Session management** with proper logout

### ✅ Logging & Monitoring
- **Security event logging** with IP addresses
- **Failed login tracking**
- **Suspicious activity detection**
- **Data masking** in logs

## 🧪 Testing Your Security Implementation

### 1. Test Password Strength
Try registering with weak passwords:
- `123456` ❌ (should be rejected)
- `password` ❌ (should be rejected)
- `SecurePass123!` ✅ (should be accepted)

### 2. Test Rate Limiting
Try logging in multiple times with wrong credentials - you should be rate limited after 5 attempts.

### 3. Test JWT Validation
Try accessing protected endpoints without a valid token - you should get 401 Unauthorized.

### 4. Test Input Sanitization
Try submitting forms with XSS payloads - they should be sanitized or rejected.

### 5. Check Security Headers
Visit your application and check browser dev tools for security headers.

## 📊 Monitoring Security

### Check Logs
```bash
# Backend logs will show security events
cd mfs-backend
npm run dev

# Look for [SECURITY] entries in the console
```

### Key Security Events to Monitor
- `LOGIN_SUCCESS` / `LOGIN_FAILED`
- `REGISTER_SUCCESS` / `REGISTER_DUPLICATE_EMAIL`
- `EMAIL_VERIFICATION_SUCCESS`
- `RATE_LIMIT` violations
- `AUTH_FAILURE` events

## 🔍 Troubleshooting

### Common Issues

#### 1. "JWT_SECRET is not defined"
**Solution**: Make sure your `.env` file has a JWT_SECRET with at least 32 characters.

#### 2. "Database connection failed"
**Solution**: Check your database credentials in the `.env` file and ensure MySQL is running.

#### 3. "Rate limiting not working"
**Solution**: Make sure you've installed `express-rate-limit` and imported the security middleware.

#### 4. "Password validation not working"
**Solution**: Ensure you're using the updated validation middleware with strong password requirements.

#### 5. "Security headers missing"
**Solution**: Check that Helmet.js is properly configured in `app.js`.

### Debug Mode
To see detailed security logs, set in your `.env`:
```env
NODE_ENV=development
DEBUG=security:*
```

## 🚀 Production Deployment

### Security Checklist for Production
- [ ] HTTPS enabled
- [ ] Strong JWT_SECRET (32+ characters)
- [ ] Database credentials secured
- [ ] Rate limiting configured
- [ ] Logging enabled
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Security headers verified
- [ ] CORS properly configured
- [ ] Error handling tested

### Environment Variables for Production
```env
NODE_ENV=production
PORT=8080
JWT_SECRET=your_production_jwt_secret_here_minimum_32_characters
DB_USER=production_db_user
DB_PASSWORD=production_db_password
DB_NAME=production_db_name
DB_HOST=production_db_host
SMTP_USER=production_smtp_user
SMTP_PASS=production_smtp_password
```

## 📞 Support

If you encounter any issues:

1. **Check the logs** for detailed error messages
2. **Verify your `.env` file** has all required variables
3. **Run the security tests** to identify specific issues
4. **Check the troubleshooting section** above
5. **Review the security audit report** for implementation details

## 🎯 Next Steps

After implementing security:

1. **Test all features** thoroughly
2. **Monitor logs** for security events
3. **Set up alerts** for suspicious activity
4. **Regular security audits** of the system
5. **Keep dependencies updated**
6. **Monitor for security vulnerabilities**

---

**🎉 Congratulations!** Your microfinance system is now secured with industry-standard security measures. 