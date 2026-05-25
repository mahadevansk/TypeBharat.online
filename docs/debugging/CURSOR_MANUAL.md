# 🎯 Manual Debugging with Cursor

Since Cursor has limited .NET debugging support, here's how to debug your TypeIndia project manually:

## 🚀 **Quick Start (2 Terminals)**

### **Terminal 1 - Backend**
```bash
cd backend
dotnet run --project src/Api/TypeIndia.Api.csproj --verbosity detailed
```

### **Terminal 2 - Frontend**
```bash
cd client
npm run dev
```

## 🔍 **Debugging Methods**

### **1. Backend Debugging**

**Add debug statements to your code:**
```csharp
// In controllers
public async Task<IActionResult> Login([FromBody] LoginRequest request)
{
    Console.WriteLine($"Debug: Login attempt for {request.Email}");
    
    var token = await _authService.LoginAsync(request.Email, request.Password);
    Console.WriteLine($"Debug: Login result - Token: {token != null}");
    
    if (token == null)
        return Unauthorized(new { Message = "Invalid credentials" });

    return Ok(new { Token = token });
}
```

**Monitor terminal output:**
- Watch for console output
- Check for error messages
- Monitor request/response logs

### **2. Frontend Debugging**

**Add debug statements:**
```typescript
// In your React components
const handleLogin = async (email: string, password: string) => {
  console.log('Debug: Login attempt', { email });
  
  try {
    const response = await apiClient.login(email, password);
    console.log('Debug: Login response', response);
    
    if (response.data?.Token) {
      console.log('Debug: Login successful');
      // Handle success
    } else {
      console.log('Debug: Login failed', response.error);
    }
  } catch (error) {
    console.error('Debug: Login error', error);
  }
};
```

**Use Chrome DevTools:**
1. **Open DevTools** (F12)
2. **Console tab** - See debug messages
3. **Network tab** - Monitor API calls
4. **Sources tab** - Set breakpoints (limited in Cursor)

### **3. API Testing**

**Test with curl:**
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Use Swagger UI:**
- Open: http://localhost:5000/swagger
- Test endpoints directly
- See request/response schemas

## 🛠️ **Enhanced Debugging**

### **Backend Logging**
```csharp
// Add to Program.cs
builder.Services.AddLogging(logging =>
{
    logging.AddConsole();
    logging.SetMinimumLevel(LogLevel.Debug);
});

// In controllers
private readonly ILogger<AuthController> _logger;

public AuthController(IAuthService authService, ILogger<AuthController> logger)
{
    _authService = authService;
    _logger = logger;
}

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

### **Frontend Logging**
```typescript
// Enhanced API client with logging
export class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    console.log(`API Request: ${options.method || 'GET'} ${endpoint}`, options.body);
    
    try {
      const response = await fetch(url, { ...options, headers });
      console.log(`API Response: ${response.status}`, await response.clone().json());
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', errorData);
        return { error: errorData.message || `HTTP ${response.status}` };
      }
      
      const data = await response.json();
      return { data };
    } catch (error) {
      console.error('Network Error:', error);
      return { error: error instanceof Error ? error.message : 'Network error' };
    }
  }
}
```

## 🐳 **Alternative: Docker Debugging**

If manual debugging is too complex:

```bash
# Start everything with Docker
docker compose up --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Debug specific service
docker compose logs -f backend | grep "Debug:"
```

## 🎯 **Best Practice Workflow**

### **For Development:**
1. **Use Cursor for coding** (AI assistance)
2. **Use manual debugging** (console logs)
3. **Use Chrome DevTools** for frontend
4. **Use Swagger UI** for API testing

### **For Complex Debugging:**
1. **Switch to VS Code** for full debugging
2. **Use breakpoints and watch variables**
3. **Debug both frontend and backend simultaneously**

## 📊 **Debugging Checklist**

### **Backend Debugging:**
- [ ] Console.WriteLine() statements added
- [ ] Logging configured
- [ ] Terminal output monitored
- [ ] API endpoints tested with curl
- [ ] Swagger UI accessible

### **Frontend Debugging:**
- [ ] console.log() statements added
- [ ] Chrome DevTools open
- [ ] Network tab monitored
- [ ] Console tab checked for errors
- [ ] API calls working

### **Full Stack Debugging:**
- [ ] Both services running
- [ ] API calls working between frontend and backend
- [ ] Authentication flow working
- [ ] Database operations working

## 🚨 **Common Issues & Solutions**

### **Backend Issues:**
- **Build errors:** Check terminal output, fix compilation errors
- **Runtime errors:** Add try-catch blocks, check logs
- **Database errors:** Check connection string, run migrations

### **Frontend Issues:**
- **API calls failing:** Check CORS, check network tab
- **Authentication issues:** Check JWT token, check localStorage
- **React errors:** Check console, check component state

### **Integration Issues:**
- **CORS errors:** Check backend CORS configuration
- **Network errors:** Check if backend is running
- **Authentication flow:** Check JWT token handling

## 💡 **Pro Tips**

1. **Use console.log() liberally** - It's your best friend in Cursor
2. **Monitor terminal output** - Backend logs are crucial
3. **Use Chrome DevTools** - Essential for frontend debugging
4. **Test with Swagger UI** - Verify API endpoints work
5. **Use curl commands** - Quick API testing
6. **Switch to VS Code** for complex debugging sessions

## 🎯 **When to Use VS Code**

**Use VS Code when you need:**
- Breakpoint debugging
- Variable inspection
- Call stack navigation
- Integrated debugging
- Professional .NET debugging

**Use Cursor when you need:**
- AI-assisted coding
- Quick code generation
- File editing
- Git operations

The manual debugging approach works well for most scenarios, but for complex debugging, VS Code is the better choice! 🚀
