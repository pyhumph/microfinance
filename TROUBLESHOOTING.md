# 🔧 Microfinance System Troubleshooting Guide

## 🚨 Current Issues Identified

### 1. **Authentication Issues**
- Frontend is calling `/api/auth/login` but backend expects `/api/auth/signin`
- Token storage inconsistency between `accessToken` and `token`

### 2. **API Endpoint Mismatches**
- Frontend and backend have different endpoint names
- Missing proper error handling for API failures

### 3. **Database Connection Issues**
- Environment variables might not be set correctly
- Database models might not be properly associated

### 4. **Frontend-Backend Communication**
- Proxy configuration might not be working correctly
- CORS issues between frontend and backend

## 🛠️ Step-by-Step Fixes

### Step 1: Fix Authentication Endpoints

**Backend Fix (authController.js):**
```javascript
// Change the endpoint from /signin to /login to match frontend
router.post("/login", signIn);
```

**Frontend Fix (SignIn.jsx):**
```javascript
// Ensure we're using the correct token key
localStorage.setItem("token", response.data.accessToken); // Change from accessToken to token
```

### Step 2: Check Environment Variables

Create a `.env` file in the backend directory:
```env
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_HOST=localhost
JWT_SECRET=your_jwt_secret_key
PORT=8080
NODE_ENV=development
```

### Step 3: Test Database Connection

Run the database debug script:
```bash
cd mfs-backend
node debug-db.js
```

### Step 4: Test API Endpoints

Run the API test script:
```bash
cd mfs-backend
node test-api.js
```

### Step 5: Check Server Status

1. **Start Backend:**
```bash
cd mfs-backend
npm install
npm run dev
```

2. **Start Frontend:**
```bash
cd mfs-frontend
npm install
npm run dev
```

3. **Check if both are running:**
- Backend should be on: http://localhost:8080
- Frontend should be on: http://localhost:5173

## 🔍 Debugging Steps

### 1. Check Browser Console
- Open Developer Tools (F12)
- Look for network errors
- Check for JavaScript errors

### 2. Check Backend Logs
- Look for database connection errors
- Check for authentication errors
- Verify API endpoints are being called

### 3. Check Database
- Ensure MySQL is running
- Verify database exists
- Check if tables are created

### 4. Test Individual Components

**Test Authentication:**
```bash
curl -X POST http://localhost:8080/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

**Test Reports (with auth):**
```bash
curl -X GET http://localhost:8080/api/reports/income \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

## 🚀 Quick Fix Script

Run this script to automatically fix common issues:

```bash
#!/bin/bash
echo "🔧 Fixing Microfinance System Issues..."

# 1. Install dependencies
echo "📦 Installing dependencies..."
cd mfs-backend && npm install
cd ../mfs-frontend && npm install

# 2. Check environment
echo "🔍 Checking environment..."
if [ ! -f "../mfs-backend/.env" ]; then
    echo "❌ .env file missing in backend"
    echo "Please create .env file with database credentials"
fi

# 3. Test database
echo "🗄️ Testing database..."
cd ../mfs-backend
node debug-db.js

# 4. Start servers
echo "🚀 Starting servers..."
echo "Backend: http://localhost:8080"
echo "Frontend: http://localhost:5173"
```

## 📋 Common Error Solutions

### Error: "Cannot connect to database"
- Check if MySQL is running
- Verify database credentials in .env
- Ensure database exists

### Error: "Authentication failed"
- Check JWT_SECRET in .env
- Verify token is being sent correctly
- Check if user exists in database

### Error: "API endpoint not found"
- Verify backend is running on correct port
- Check if proxy is configured correctly
- Ensure endpoint names match

### Error: "CORS error"
- Check CORS configuration in backend
- Verify frontend URL is in allowed origins
- Ensure proper headers are set

## 🎯 Expected Behavior After Fixes

1. **Authentication:**
   - User can sign in successfully
   - Token is stored correctly
   - User is redirected to dashboard

2. **Reports:**
   - Income report shows data or "No Data Available"
   - Expenses report shows data or "No Data Available"
   - Profit & Loss report shows data or "No Data Available"
   - Date range picker works correctly

3. **Forms & Members:**
   - Can create new forms
   - Can add new members
   - Can create loan applications
   - All data is saved to database

## 📞 Support

If issues persist after following this guide:
1. Check the browser console for specific errors
2. Check the backend logs for server errors
3. Run the debug scripts to identify specific issues
4. Verify all environment variables are set correctly 