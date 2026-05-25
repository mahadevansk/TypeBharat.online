#!/bin/bash

# TypeIndia Cursor Debugging Script
# This script helps you debug the application using Cursor

echo "🚀 TypeIndia Cursor Debugging Setup"
echo "================================="

# Check prerequisites
echo ""
echo "📋 Checking prerequisites..."

# Check .NET
if command -v dotnet &> /dev/null; then
    echo "✅ .NET SDK: $(dotnet --version)"
else
    echo "❌ .NET SDK not found"
    echo "Please install .NET 8 SDK from https://dotnet.microsoft.com/download"
    exit 1
fi

# Check Node.js
if command -v node &> /dev/null; then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js not found"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo ""
echo "🔧 Setting up debugging environment..."

# Build backend
echo ""
echo "📦 Building backend..."
cd backend
dotnet build
if [ $? -ne 0 ]; then
    echo "❌ Backend build failed"
    exit 1
fi
echo "✅ Backend built successfully"

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd ../client
npm install
if [ $? -ne 0 ]; then
    echo "❌ Frontend dependencies failed"
    exit 1
fi
echo "✅ Frontend dependencies installed"

cd ..

echo ""
echo "🎯 Cursor Debugging Options:"
echo "1. Manual Terminal Debugging (Recommended for Cursor)"
echo "2. Docker Compose Debugging"
echo "3. Switch to VS Code for Full Debugging"

echo ""
echo "🚀 Starting Manual Debugging..."
echo "Opening two terminals for backend and frontend..."

# Start backend in new terminal
echo ""
echo "🔧 Backend Terminal Commands:"
echo "cd backend"
echo "dotnet run --project src/Api/TypeIndia.Api.csproj --verbosity detailed"

# Start frontend in new terminal  
echo ""
echo "🔧 Frontend Terminal Commands:"
echo "cd client"
echo "npm run dev"

echo ""
echo "📊 Debugging URLs:"
echo "• Backend API: http://localhost:5000"
echo "• Swagger UI: http://localhost:5000/swagger"
echo "• Frontend: http://localhost:5173"
echo "• Health Check: http://localhost:5000/health"

echo ""
echo "🧪 Test Commands:"
echo "# Test backend health"
echo "curl http://localhost:5000/health"
echo ""
echo "# Test user registration"
echo 'curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"'

echo ""
echo "💡 Cursor Debugging Tips:"
echo "• Use console.log() for frontend debugging"
echo "• Use Console.WriteLine() for backend debugging"
echo "• Use Chrome DevTools (F12) for frontend debugging"
echo "• Monitor terminal output for backend logs"
echo "• Use Swagger UI for API testing"

echo ""
echo "🎯 For Full Debugging Experience:"
echo "Consider using Visual Studio Code for:"
echo "• Breakpoint debugging"
echo "• Variable inspection"
echo "• Call stack navigation"
echo "• Integrated debugging"

echo ""
echo "✅ Cursor debugging setup complete!"
echo "Run the commands above in separate terminals to start debugging!"
