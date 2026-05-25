# TypeIndia Cursor Debugging Script
# This script helps you debug the application using Cursor

Write-Host "🚀 TypeIndia Cursor Debugging Setup" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Check prerequisites
Write-Host "`n📋 Checking prerequisites..." -ForegroundColor Yellow

# Check .NET
try {
    $dotnetVersion = dotnet --version
    Write-Host "✅ .NET SDK: $dotnetVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ .NET SDK not found" -ForegroundColor Red
    Write-Host "Please install .NET 8 SDK from https://dotnet.microsoft.com/download" -ForegroundColor Yellow
    exit 1
}

# Check Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found" -ForegroundColor Red
    Write-Host "Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n🔧 Setting up debugging environment..." -ForegroundColor Yellow

# Build backend
Write-Host "`n📦 Building backend..." -ForegroundColor Cyan
cd backend
dotnet build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Backend build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Backend built successfully" -ForegroundColor Green

# Install frontend dependencies
Write-Host "`n📦 Installing frontend dependencies..." -ForegroundColor Cyan
cd ../client
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Frontend dependencies failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green

cd ..

Write-Host "`n🎯 Cursor Debugging Options:" -ForegroundColor Cyan
Write-Host "1. Manual Terminal Debugging (Recommended for Cursor)" -ForegroundColor White
Write-Host "2. Docker Compose Debugging" -ForegroundColor White
Write-Host "3. Switch to VS Code for Full Debugging" -ForegroundColor White

Write-Host "`n🚀 Starting Manual Debugging..." -ForegroundColor Green
Write-Host "Opening two terminals for backend and frontend..." -ForegroundColor Yellow

# Start backend in new terminal
Write-Host "`n🔧 Backend Terminal Commands:" -ForegroundColor Cyan
Write-Host "cd backend" -ForegroundColor White
Write-Host "dotnet run --project src/Api/TypeIndia.Api.csproj --verbosity detailed" -ForegroundColor White

# Start frontend in new terminal  
Write-Host "`n🔧 Frontend Terminal Commands:" -ForegroundColor Cyan
Write-Host "cd client" -ForegroundColor White
Write-Host "npm run dev" -ForegroundColor White

Write-Host "`n📊 Debugging URLs:" -ForegroundColor Cyan
Write-Host "• Backend API: http://localhost:5000" -ForegroundColor White
Write-Host "• Swagger UI: http://localhost:5000/swagger" -ForegroundColor White
Write-Host "• Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "• Health Check: http://localhost:5000/health" -ForegroundColor White

Write-Host "`n🧪 Test Commands:" -ForegroundColor Cyan
Write-Host "# Test backend health" -ForegroundColor White
Write-Host "curl http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "# Test user registration" -ForegroundColor White
Write-Host 'curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{""email"":""test@example.com"",""password"":""password123""}"' -ForegroundColor White

Write-Host "`nCursor Debugging Tips:" -ForegroundColor Cyan
Write-Host "• Use console.log() for frontend debugging" -ForegroundColor White
Write-Host "• Use Console.WriteLine() for backend debugging" -ForegroundColor White
Write-Host "• Use Chrome DevTools (F12) for frontend debugging" -ForegroundColor White
Write-Host "• Monitor terminal output for backend logs" -ForegroundColor White
Write-Host "• Use Swagger UI for API testing" -ForegroundColor White

Write-Host "`n🎯 For Full Debugging Experience:" -ForegroundColor Yellow
Write-Host "Consider using Visual Studio Code for:" -ForegroundColor White
Write-Host "• Breakpoint debugging" -ForegroundColor White
Write-Host "• Variable inspection" -ForegroundColor White
Write-Host "• Call stack navigation" -ForegroundColor White
Write-Host "• Integrated debugging" -ForegroundColor White

Write-Host "`n✅ Cursor debugging setup complete!" -ForegroundColor Green
Write-Host "Run the commands above in separate terminals to start debugging!" -ForegroundColor Yellow
