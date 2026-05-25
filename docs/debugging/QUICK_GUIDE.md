# 🐛 Quick Debug Guide for TypeIndia

## 🚀 **Quick Start Debugging**

### **Option 1: VS Code Debugging (Recommended)**

1. **Open VS Code in project root**
2. **Press F5** and select:
   - `Launch Full Stack` - Debug both frontend and backend
   - `Launch Backend API` - Debug only backend
   - `Launch Frontend (Chrome)` - Debug only frontend

### **Option 2: Docker Compose (Production-like)**

```bash
# Start everything
docker compose up --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend
```

### **Option 3: Manual Development**

**Terminal 1 (Backend):**
```bash
cd backend
dotnet run --project src/Api/TypeIndia.Api.csproj
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

## 🔍 **Common Debug Scenarios**

### **1. Frontend Not Connecting to Backend**

**Symptoms:**
- CORS errors in browser console
- Network requests failing
- "Connection refused" errors

**Debug Steps:**
```bash
# Check if backend is running
curl http://localhost:5000/health

# Check CORS configuration in backend/Program.cs
# Should include your frontend URL
```

**Fix:**
```csharp
// In backend/src/Api/Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalhost", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
```

### **2. Authentication Issues**

**Symptoms:**
- 401 Unauthorized errors
- JWT token not being sent
- Login not working

**Debug Steps:**
```typescript
// Check token in browser console
console.log('Token:', localStorage.getItem('auth_token'));

// Decode JWT payload
const token = localStorage.getItem('auth_token');
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('JWT payload:', payload);
}
```

**Backend Debug:**
```csharp
// Add to AuthController
[HttpPost("login")]
public async Task<IActionResult> Login([FromBody] LoginRequest request)
{
    _logger.LogInformation("Login attempt for {Email}", request.Email);
    
    var token = await _authService.LoginAsync(request.Email, request.Password);
    if (token == null)
    {
        _logger.LogWarning("Login failed for {Email}", request.Email);
        return Unauthorized(new { Message = "Invalid credentials" });
    }
    
    _logger.LogInformation("Login successful for {Email}", request.Email);
    return Ok(new { Token = token });
}
```

### **3. Database Connection Issues**

**Symptoms:**
- "Database connection failed" errors
- Migration errors
- Entity not found errors

**Debug Steps:**
```bash
# Check database connection
cd backend
dotnet ef database update --project src/Infrastructure --startup-project src/Api

# Check if database file exists (SQLite)
ls -la *.db

# Check PostgreSQL connection (if using Docker)
docker exec -it typeindia_postgres_1 psql -U typeindia -d typeindia
```

**Add Health Check:**
```csharp
// Add to Program.cs
app.MapGet("/health", async (TypeIndiaDbContext context) =>
{
    try
    {
        await context.Database.CanConnectAsync();
        return Results.Ok(new { Status = "Healthy", Database = "Connected" });
    }
    catch (Exception ex)
    {
        return Results.Problem($"Database connection failed: {ex.Message}");
    }
});
```

### **4. API Endpoint Not Working**

**Debug Steps:**
1. **Check Swagger UI:** http://localhost:5000/swagger
2. **Test with curl:**
```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

3. **Check logs:**
```bash
# Backend logs
docker compose logs -f backend

# Or if running locally
dotnet run --project backend/src/Api/TypeIndia.Api.csproj
```

## 🛠️ **Debugging Tools Setup**

### **VS Code Extensions (Install these):**
- C# Dev Kit
- .NET Install Tool
- REST Client
- Thunder Client
- React Developer Tools (browser extension)

### **Browser Extensions:**
- React Developer Tools
- Redux DevTools (if using Redux)
- JSON Formatter

## 📊 **Performance Debugging**

### **Frontend Performance:**
```typescript
// Add to React components
import { Profiler } from 'react';

function onRenderCallback(id, phase, actualDuration) {
  console.log('Component:', id, 'Phase:', phase, 'Duration:', actualDuration);
}

<Profiler id="App" onRender={onRenderCallback}>
  <App />
</Profiler>
```

### **Backend Performance:**
```csharp
// Add to controllers
public async Task<IActionResult> GetLessons()
{
    var stopwatch = Stopwatch.StartNew();
    
    try
    {
        var lessons = await _lessonRepository.GetAllAsync();
        stopwatch.Stop();
        
        _logger.LogInformation("GetLessons completed in {ElapsedMs}ms", stopwatch.ElapsedMilliseconds);
        return Ok(lessons);
    }
    catch (Exception ex)
    {
        stopwatch.Stop();
        _logger.LogError(ex, "GetLessons failed after {ElapsedMs}ms", stopwatch.ElapsedMilliseconds);
        throw;
    }
}
```

## 🐳 **Docker Debugging**

### **Debug Running Containers:**
```bash
# List running containers
docker ps

# View container logs
docker logs -f <container-name>

# Execute shell in container
docker exec -it <container-name> /bin/bash

# Debug .NET app in container
docker exec -it <container-name> dotnet attach <process-id>
```

### **Debug Docker Compose:**
```bash
# Start with debug output
docker compose up --build --verbose

# Check service health
docker compose ps

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```

## 🧪 **Testing Debugging**

### **Run Tests with Debug Output:**
```bash
# Backend tests
cd backend
dotnet test --verbosity normal

# Frontend tests
cd client
npm test -- --verbose
```

### **Debug Specific Test:**
```bash
# Backend - run specific test class
dotnet test --filter "ClassName=KeyboardLayoutTests"

# Frontend - run specific test
npm test -- --testNamePattern="should render"
```

## 📱 **Mobile/Responsive Debugging**

### **Chrome DevTools:**
1. Open DevTools (F12)
2. Click device toggle (Ctrl+Shift+M)
3. Select device or custom dimensions
4. Test responsive behavior

### **Network Debugging:**
1. Open DevTools → Network tab
2. Filter by XHR/Fetch
3. Check request/response headers
4. Monitor API call timing

## 🔧 **Environment-Specific Debugging**

### **Development Environment:**
```bash
# Set development environment
export ASPNETCORE_ENVIRONMENT=Development
export NODE_ENV=development

# Run with debug logging
dotnet run --project backend/src/Api/TypeIndia.Api.csproj --verbosity detailed
```

### **Production Environment:**
```bash
# Set production environment
export ASPNETCORE_ENVIRONMENT=Production
export NODE_ENV=production

# Run with minimal logging
dotnet run --project backend/src/Api/TypeIndia.Api.csproj --verbosity quiet
```

## 🚨 **Emergency Debugging**

### **When Nothing Works:**
1. **Check all services are running:**
```bash
# Check ports
netstat -an | grep :5000
netstat -an | grep :3000
netstat -an | grep :5432
```

2. **Restart everything:**
```bash
# Stop all containers
docker compose down

# Remove volumes (careful - this deletes data!)
docker compose down -v

# Rebuild and start
docker compose up --build
```

3. **Check logs for errors:**
```bash
# System logs
docker system logs

# Application logs
docker compose logs --tail=100
```

## 📞 **Getting Help**

### **Debug Information to Collect:**
1. **Environment details:**
   - OS version
   - Docker version
   - .NET version
   - Node.js version

2. **Error logs:**
   - Browser console errors
   - Backend logs
   - Docker logs

3. **Configuration:**
   - .env file contents (remove secrets)
   - docker-compose.yml
   - package.json dependencies

### **Common Solutions:**
- **Port conflicts:** Change ports in docker-compose.yml
- **Permission issues:** Run with appropriate user permissions
- **Memory issues:** Increase Docker memory allocation
- **Network issues:** Check firewall and proxy settings

Remember: **Debugging is a skill that improves with practice!** 🎯
