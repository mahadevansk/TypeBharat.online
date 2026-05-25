# 🐛 Debugging Guide for TypeIndia

This guide covers debugging techniques for both frontend (React + TypeScript) and backend (.NET 8) components.

## 🎯 Frontend Debugging (React + TypeScript)

### 1. Development Server Debugging

**Start with debugging enabled:**
```bash
cd client
npm run dev
# or with debug port
npm run dev -- --debug
```

**VS Code Configuration:**
Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch Chrome",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/client/src",
      "sourceMaps": true
    },
    {
      "name": "Attach to Chrome",
      "type": "chrome",
      "request": "attach",
      "port": 9222,
      "webRoot": "${workspaceFolder}/client/src"
    }
  ]
}
```

### 2. React DevTools

**Install React DevTools:**
- Chrome: [React Developer Tools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- Firefox: [React Developer Tools](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

**Usage:**
- Inspect component state and props
- Debug hooks and context
- Performance profiling
- Component tree visualization

### 3. Console Debugging

**Add debug statements:**
```typescript
// In your React components
console.log('Component rendered:', { props, state });
console.warn('Warning message');
console.error('Error occurred:', error);

// Debug API calls
const response = await apiClient.login(email, password);
console.log('Login response:', response);
```

### 4. Network Debugging

**Chrome DevTools Network Tab:**
- Monitor API calls
- Check request/response headers
- Debug CORS issues
- Analyze performance

**API Client Debugging:**
```typescript
// Add to apiClient.ts
private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  console.log(`API Request: ${options.method || 'GET'} ${endpoint}`, options.body);
  
  try {
    const response = await fetch(url, { ...options, headers });
    console.log(`API Response: ${response.status}`, await response.clone().json());
    // ... rest of method
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}
```

### 5. State Debugging

**Redux DevTools (if using Redux):**
```bash
npm install @reduxjs/toolkit react-redux
```

**Context Debugging:**
```typescript
// Add to AuthContext.tsx
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Debug context changes
const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  
  useEffect(() => {
    console.log('Auth state changed:', { user, isAuthenticated: !!user });
  }, [user]);
  
  // ... rest of provider
};
```

## 🔧 Backend Debugging (.NET 8)

### 1. Visual Studio / VS Code Debugging

**VS Code Configuration:**
Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch API",
      "type": "coreclr",
      "request": "launch",
      "preLaunchTask": "build",
      "program": "${workspaceFolder}/backend/src/Api/bin/Debug/net8.0/TypeIndia.Api.dll",
      "args": [],
      "cwd": "${workspaceFolder}/backend/src/Api",
      "console": "internalConsole",
      "stopAtEntry": false
    },
    {
      "name": "Attach to Process",
      "type": "coreclr",
      "request": "attach",
      "processId": "${command:pickProcess}"
    }
  ]
}
```

**Tasks Configuration (`.vscode/tasks.json`):**
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "build",
      "command": "dotnet",
      "type": "process",
      "args": [
        "build",
        "${workspaceFolder}/backend/TypeIndia.sln",
        "/property:GenerateFullPaths=true",
        "/consoleloggerparameters:NoSummary"
      ],
      "problemMatcher": "$msCompile"
    }
  ]
}
```

### 2. Command Line Debugging

**Run with debug symbols:**
```bash
cd backend
dotnet run --project src/Api/TypeIndia.Api.csproj --configuration Debug
```

**Attach debugger:**
```bash
# Find process ID
dotnet run --project src/Api/TypeIndia.Api.csproj &
ps aux | grep TypeIndia.Api

# Attach debugger
dotnet attach <process-id>
```

### 3. Logging and Diagnostics

**Structured Logging:**
```csharp
// In Program.cs
builder.Services.AddLogging(logging =>
{
    logging.AddConsole();
    logging.AddDebug();
    logging.SetMinimumLevel(LogLevel.Debug);
});

// In controllers
public class AuthController : ControllerBase
{
    private readonly ILogger<AuthController> _logger;
    
    public AuthController(IAuthService authService, ILogger<AuthController> logger)
    {
        _authService = authService;
        _logger = logger;
    }
    
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        _logger.LogInformation("User registration attempt for {Email}", request.Email);
        
        try
        {
            var token = await _authService.RegisterAsync(request.Email, request.Password);
            _logger.LogInformation("User {Email} registered successfully", request.Email);
            return Ok(new { Token = token });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning("Registration failed for {Email}: {Error}", request.Email, ex.Message);
            return BadRequest(new { Message = ex.Message });
        }
    }
}
```

### 4. Database Debugging

**EF Core Logging:**
```csharp
// In Program.cs
builder.Services.AddDbContext<TypeIndiaDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    if (builder.Environment.IsDevelopment())
    {
        options.UseSqlite(connectionString);
        options.EnableSensitiveDataLogging();
        options.EnableDetailedErrors();
    }
    else
    {
        options.UseNpgsql(connectionString);
    }
    
    // Add logging
    options.LogTo(Console.WriteLine, LogLevel.Information);
});
```

**SQL Query Debugging:**
```csharp
// Add to repository methods
public async Task<User?> GetByEmailAsync(string email)
{
    _logger.LogDebug("Querying user by email: {Email}", email);
    
    var user = await _context.Users
        .FirstOrDefaultAsync(u => u.Email == email);
        
    _logger.LogDebug("User found: {UserFound}", user != null);
    return user;
}
```

### 5. API Debugging

**Swagger UI:**
- Navigate to: http://localhost:5000/swagger
- Test endpoints directly
- View request/response schemas
- Debug authentication

**Postman/Insomnia:**
```json
{
  "name": "TypeIndia API",
  "requests": [
    {
      "name": "Register User",
      "method": "POST",
      "url": "http://localhost:5000/api/auth/register",
      "headers": {
        "Content-Type": "application/json"
      },
      "body": {
        "email": "test@example.com",
        "password": "password123"
      }
    }
  ]
}
```

## 🐳 Docker Debugging

### 1. Container Debugging

**Run with debug port:**
```bash
# Backend with debug port
docker run -p 5000:5000 -p 5001:5001 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e ASPNETCORE_URLS="http://+:5000;https://+:5001" \
  typeindia-backend

# Frontend with debug
docker run -p 3000:3000 -p 9229:9229 \
  -e NODE_ENV=development \
  typeindia-frontend
```

**Debug running container:**
```bash
# List running containers
docker ps

# Execute shell in container
docker exec -it <container-id> /bin/bash

# View container logs
docker logs -f <container-id>

# Debug .NET app in container
docker exec -it <container-id> dotnet attach <process-id>
```

### 2. Docker Compose Debugging

**Debug mode docker-compose:**
```yaml
# Add to docker-compose.yml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ASPNETCORE_URLS=http://+:5000
    ports:
      - "5000:5000"
      - "5001:5001"  # Debug port
    volumes:
      - ./backend:/app  # Mount source for hot reload
```

**Debug commands:**
```bash
# Start with debug ports
docker compose up --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart specific service
docker compose restart backend
```

## 🔍 Common Debugging Scenarios

### 1. CORS Issues

**Frontend Error:**
```
Access to fetch at 'http://localhost:5000/api/auth/login' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Backend Fix:**
```csharp
// In Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalhost", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // Add this for cookies/auth
    });
});
```

### 2. Authentication Issues

**Debug JWT Token:**
```typescript
// Frontend - decode JWT
const token = localStorage.getItem('auth_token');
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('JWT payload:', payload);
  console.log('Token expires:', new Date(payload.exp * 1000));
}
```

**Backend JWT Debug:**
```csharp
// Add to AuthService
public async Task<string> GenerateJwtTokenAsync(int userId, string email)
{
    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSecret));
    var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
        new Claim(ClaimTypes.Email, email),
        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
    };

    var token = new JwtSecurityToken(
        issuer: _jwtIssuer,
        audience: _jwtAudience,
        claims: claims,
        expires: DateTime.UtcNow.AddHours(1),
        signingCredentials: credentials
    );

    var tokenString = new JwtSecurityTokenHandler().WriteToken(token);
    
    // Debug logging
    _logger.LogDebug("Generated JWT for user {UserId}: {Token}", userId, tokenString);
    
    return tokenString;
}
```

### 3. Database Connection Issues

**Check connection string:**
```csharp
// Add to Program.cs
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
_logger.LogInformation("Using connection string: {ConnectionString}", 
    connectionString?.Replace("Password=", "Password=***"));
```

**Test database connection:**
```csharp
// Add health check endpoint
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

## 🛠️ Debugging Tools

### Frontend Tools:
- **React DevTools**: Component inspection
- **Redux DevTools**: State management debugging
- **Chrome DevTools**: Network, Console, Performance
- **VS Code**: Breakpoints, variable inspection

### Backend Tools:
- **Visual Studio Debugger**: Full debugging experience
- **VS Code**: Lightweight debugging
- **dotnet CLI**: Command-line debugging
- **Swagger UI**: API testing
- **EF Core Logging**: SQL query debugging

### Database Tools:
- **pgAdmin**: PostgreSQL management
- **SQLite Browser**: SQLite inspection
- **EF Core Migrations**: Database schema management

## 📊 Performance Debugging

### Frontend Performance:
```typescript
// React Profiler
import { Profiler } from 'react';

function onRenderCallback(id, phase, actualDuration) {
  console.log('Component:', id, 'Phase:', phase, 'Duration:', actualDuration);
}

<Profiler id="App" onRender={onRenderCallback}>
  <App />
</Profiler>
```

### Backend Performance:
```csharp
// Add performance logging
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

This comprehensive debugging guide will help you troubleshoot issues in both frontend and backend effectively!
