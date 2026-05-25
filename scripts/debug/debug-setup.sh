#!/bin/bash

# TypeIndia Debug Setup Script
# Run this script to set up debugging environment

echo "🚀 Setting up TypeIndia debugging environment..."

# Check if Docker is running
echo "📋 Checking prerequisites..."

# Check Docker
if command -v docker &> /dev/null; then
    echo "✅ Docker is installed"
else
    echo "❌ Docker is not installed"
    echo "Please install Docker and ensure it's running"
    exit 1
fi

# Check .NET
if command -v dotnet &> /dev/null; then
    echo "✅ .NET SDK is installed"
else
    echo "❌ .NET SDK is not installed"
    echo "Please install .NET 8 SDK from https://dotnet.microsoft.com/download"
    exit 1
fi

# Check Node.js
if command -v node &> /dev/null; then
    echo "✅ Node.js is installed"
else
    echo "❌ Node.js is not installed"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo ""
echo "🔧 Setting up debugging environment..."

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    cp env.example .env
    echo "✅ Created .env file from template"
else
    echo "✅ .env file already exists"
fi

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd client
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi
cd ..

# Restore backend dependencies
echo ""
echo "📦 Restoring backend dependencies..."
cd backend
dotnet restore
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies restored"
else
    echo "❌ Failed to restore backend dependencies"
    exit 1
fi
cd ..

echo ""
echo "🎯 Debugging Options:"
echo "1. Full Stack Debug (VS Code): Press F5 and select 'Launch Full Stack'"
echo "2. Backend only: Press F5 and select 'Launch Backend API'"
echo "3. Frontend only: Press F5 and select 'Launch Frontend (Chrome)'"
echo "4. Docker Compose: Run 'docker compose up --build'"

echo ""
echo "🔍 Debugging URLs:"
echo "• Frontend: http://localhost:3000 (Docker) or http://localhost:5173 (Dev)"
echo "• Backend API: http://localhost:5000"
echo "• Swagger UI: http://localhost:5000/swagger"
echo "• Health Check: http://localhost:5000/health"

echo ""
echo "🧪 Test Commands:"
echo "• Run all tests: dotnet test backend/TypeIndia.sln"
echo "• Frontend tests: cd client && npm test"
echo "• Database migration: dotnet ef database update --project backend/src/Infrastructure --startup-project backend/src/Api"

echo ""
echo "📚 Debugging Tips:"
echo "• Use Chrome DevTools for frontend debugging"
echo "• Use VS Code debugger for backend step-through debugging"
echo "• Check Docker logs: docker compose logs -f [service-name]"
echo "• Monitor API calls in Network tab"

echo ""
echo "✅ Debug setup complete! Happy debugging! 🐛"
