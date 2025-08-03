#!/bin/bash

echo "🚀 Starting Microfinance System..."
echo "=================================="

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i :$1 >/dev/null 2>&1
}

# Check if Node.js is installed
if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Check if MySQL is running (port 3306)
if ! port_in_use 3306; then
    echo "⚠️  MySQL doesn't seem to be running on port 3306"
    echo "   Please start MySQL first:"
    echo "   sudo systemctl start mysql"
    echo "   or"
    echo "   sudo service mysql start"
fi

# Check if backend port is free
if port_in_use 8080; then
    echo "⚠️  Port 8080 is already in use. Stopping existing process..."
    pkill -f "node.*app.js" || true
    sleep 2
fi

# Check if frontend port is free
if port_in_use 5173; then
    echo "⚠️  Port 5173 is already in use. Stopping existing process..."
    pkill -f "vite" || true
    sleep 2
fi

echo ""
echo "📦 Installing dependencies..."

# Install backend dependencies
echo "Installing backend dependencies..."
cd mfs-backend
if [ ! -d "node_modules" ]; then
    npm install
else
    echo "Backend dependencies already installed"
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ .env file missing in backend directory"
    echo "Please create .env file with the following content:"
    echo ""
    echo "DB_USER=your_db_user"
    echo "DB_PASSWORD=your_db_password"
    echo "DB_NAME=your_db_name"
    echo "DB_HOST=localhost"
    echo "JWT_SECRET=your_jwt_secret_key"
    echo "PORT=8080"
    echo "NODE_ENV=development"
    echo ""
    echo "Replace the values with your actual database credentials"
    exit 1
fi

# Test database connection
echo "🗄️  Testing database connection..."
node debug-db.js

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd ../mfs-frontend
if [ ! -d "node_modules" ]; then
    npm install
else
    echo "Frontend dependencies already installed"
fi

echo ""
echo "🚀 Starting servers..."

# Start backend in background
echo "Starting backend server on http://localhost:8080"
cd ../mfs-backend
npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "Starting frontend server on http://localhost:5173"
cd ../mfs-frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ System started successfully!"
echo ""
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:8080"
echo ""
echo "🔍 To check if everything is working:"
echo "   1. Open http://localhost:5173 in your browser"
echo "   2. Try to sign in with your credentials"
echo "   3. Check the browser console for any errors"
echo ""
echo "🛑 To stop the system, press Ctrl+C"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for background processes
wait 