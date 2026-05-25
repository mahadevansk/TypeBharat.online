# TypeIndia Debug Setup Script
# Run this script to set up debugging environment

Write-Host "🚀 Setting up TypeIndia debugging environment..." -ForegroundColor Green

# Check if Docker is running
Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow

# Check Docker
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed or not running" -ForegroundColor Red
    Write-Host "Please install Docker Desktop and ensure it's running" -ForegroundColor Yellow
    exit 1
}

# Check .NET
try {
    dotnet --version | Out-Null
    Write-Host "✅ .NET SDK is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ .NET SDK is not installed" -ForegroundColor Red
    Write-Host "Please install .NET 8 SDK from https://dotnet.microsoft.com/download" -ForegroundColor Yellow
    exit 1
}

# Check Node.js
try {
    node --version | Out-Null
    Write-Host "✅ Node.js is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n🔧 Setting up debugging environment..." -ForegroundColor Yellow

# Create .env file if it doesn't exist
if (-not (Test-Path ".env")) {
    Copy-Item "env.example" ".env"
    Write-Host "✅ Created .env file from template" -ForegroundColor Green
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# Install frontend dependencies
Write-Host "`n📦 Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location "client"
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
    exit 1
}
Set-Location ".."

# Restore backend dependencies
Write-Host "`n📦 Restoring backend dependencies..." -ForegroundColor Yellow
Set-Location "backend"
dotnet restore
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Backend dependencies restored" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to restore backend dependencies" -ForegroundColor Red
    exit 1
}
Set-Location ".."

Write-Host "`n🎯 Debugging Options:" -ForegroundColor Cyan
Write-Host "1. Full Stack Debug (VS Code): Press F5 and select 'Launch Full Stack'" -ForegroundColor White
Write-Host "2. Backend only: Press F5 and select 'Launch Backend API'" -ForegroundColor White
Write-Host "3. Frontend only: Press F5 and select 'Launch Frontend (Chrome)'" -ForegroundColor White
Write-Host "4. Docker Compose: Run 'docker compose up --build'" -ForegroundColor White

Write-Host "`n🔍 Debugging URLs:" -ForegroundColor Cyan
Write-Host "• Frontend: http://localhost:3000 (Docker) or http://localhost:5173 (Dev)" -ForegroundColor White
Write-Host "• Backend API: http://localhost:5000" -ForegroundColor White
Write-Host "• Swagger UI: http://localhost:5000/swagger" -ForegroundColor White
Write-Host "• Health Check: http://localhost:5000/health" -ForegroundColor White

Write-Host "`n🧪 Test Commands:" -ForegroundColor Cyan
Write-Host "• Run all tests: dotnet test backend/TypeIndia.sln" -ForegroundColor White
Write-Host "• Frontend tests: cd client && npm test" -ForegroundColor White
Write-Host "• Database migration: dotnet ef database update --project backend/src/Infrastructure --startup-project backend/src/Api" -ForegroundColor White

Write-Host "`n📚 Debugging Tips:" -ForegroundColor Cyan
Write-Host "• Use Chrome DevTools for frontend debugging" -ForegroundColor White
Write-Host "• Use VS Code debugger for backend step-through debugging" -ForegroundColor White
Write-Host "• Check Docker logs: docker compose logs -f [service-name]" -ForegroundColor White
Write-Host "• Monitor API calls in Network tab" -ForegroundColor White

Write-Host "`n✅ Debug setup complete! Happy debugging! 🐛" -ForegroundColor Green
