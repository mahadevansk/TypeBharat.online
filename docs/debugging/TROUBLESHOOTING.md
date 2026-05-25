# 🐛 Debugging Troubleshooting Guide

## ✅ **Issues Fixed**

### **1. Backend Compilation Error**
**Problem:** `IConfiguration` type not found in `AuthService.cs`
**Solution:** Added `using Microsoft.Extensions.Configuration;`
**Status:** ✅ Fixed

### **2. JWT Security Vulnerability**
**Problem:** `System.IdentityModel.Tokens.Jwt` version 7.0.3 has security issues
**Solution:** Updated to version 8.0.0
**Status:** ✅ Fixed

### **3. Async Method Warning**
**Problem:** `GenerateJwtTokenAsync` method was async but had no await
**Solution:** Changed to return `Task<string>` and use `Task.FromResult()`
**Status:** ✅ Fixed

## 🚀 **How to Debug Now**

### **Step 1: Test Individual Components**

**Test Backend:**
```bash
cd backend
dotnet build
dotnet run --project src/Api/TypeIndia.Api.csproj
```

**Test Frontend:**
```bash
cd client
npm run dev
```

### **Step 2: VS Code Full Stack Debugging**

1. **Open VS Code** in project root
2. **Press F5** or go to Run and Debug panel
3. **Select "Launch Full Stack"** from dropdown
4. **Click the green play button**

### **Step 3: If Still Having Issues**

**Check VS Code Extensions:**
- Install "C# Dev Kit" extension
- Install "Debugger for Chrome" extension
- Install "REST Client" extension

**Manual Debug Steps:**
1. **Start Backend First:**
   - Press F5 → Select "Launch Backend API"
   - Wait for "Application started" message
   - Check http://localhost:5000/swagger

2. **Then Start Frontend:**
   - Press F5 → Select "Launch Frontend (Chrome)"
   - Should open Chrome with http://localhost:5173

## 🔍 **Common Issues & Solutions**

### **Issue 1: "Launch Full Stack" Not Working**

**Symptoms:**
- VS Code shows error when trying to launch
- One or both services fail to start
- Chrome doesn't open

**Solutions:**
1. **Check if ports are free:**
```bash
# Check if ports 5000 and 5173 are in use
netstat -an | findstr :5000
netstat -an | findstr :5173
```

2. **Kill existing processes:**
```bash
# Kill any existing dotnet processes
taskkill /f /im dotnet.exe
# Kill any existing node processes
taskkill /f /im node.exe
```

3. **Try individual debugging:**
   - First debug backend only
   - Then debug frontend only
   - Finally try full stack

### **Issue 2: Backend Won't Start**

**Symptoms:**
- Build errors
- Runtime errors
- Database connection issues

**Solutions:**
1. **Clean and rebuild:**
```bash
cd backend
dotnet clean
dotnet build
```

2. **Check database file:**
```bash
# Check if SQLite database exists
dir *.db
```

3. **Run with verbose logging:**
```bash
dotnet run --project src/Api/TypeIndia.Api.csproj --verbosity detailed
```

### **Issue 3: Frontend Won't Start**

**Symptoms:**
- npm install fails
- Vite dev server won't start
- Chrome debugging fails

**Solutions:**
1. **Clear npm cache:**
```bash
cd client
npm cache clean --force
rm -rf node_modules
npm install
```

2. **Check Node.js version:**
```bash
node --version
# Should be 18+ for best compatibility
```

3. **Try different port:**
```bash
npm run dev -- --port 3000
```

### **Issue 4: Chrome Debugging Issues**

**Symptoms:**
- Chrome opens but debugging doesn't work
- Source maps not loading
- Breakpoints not hitting

**Solutions:**
1. **Check Chrome extensions:**
   - Disable ad blockers
   - Disable other debugging extensions

2. **Try different Chrome profile:**
   - Use incognito mode
   - Create new Chrome profile

3. **Check VS Code Chrome extension:**
   - Update "Debugger for Chrome" extension
   - Restart VS Code

## 🛠️ **Alternative Debugging Methods**

### **Method 1: Docker Compose (Recommended for Production-like)**
```bash
# Start everything with Docker
docker compose up --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend
```

### **Method 2: Manual Terminal Debugging**
```bash
# Terminal 1 - Backend
cd backend
dotnet run --project src/Api/TypeIndia.Api.csproj

# Terminal 2 - Frontend
cd client
npm run dev
```

### **Method 3: Individual VS Code Debugging**
1. **Debug Backend Only:**
   - F5 → "Launch Backend API"
   - Set breakpoints in controllers
   - Test with Swagger UI

2. **Debug Frontend Only:**
   - F5 → "Launch Frontend (Chrome)"
   - Use Chrome DevTools
   - Set breakpoints in React components

## 📊 **Debugging Checklist**

### **Before Starting:**
- [ ] Backend builds without errors
- [ ] Frontend dependencies installed
- [ ] Ports 5000 and 5173 are free
- [ ] VS Code extensions installed
- [ ] Chrome is installed

### **During Debugging:**
- [ ] Backend starts and shows "Application started"
- [ ] Frontend starts and shows "Local: http://localhost:5173"
- [ ] Chrome opens with correct URL
- [ ] Breakpoints are set in code
- [ ] Network requests work between frontend and backend

### **After Debugging:**
- [ ] Stop all debug sessions
- [ ] Close Chrome debugging windows
- [ ] Check for any remaining processes

## 🚨 **Emergency Debugging**

### **When Nothing Works:**
1. **Restart VS Code**
2. **Restart computer**
3. **Check Windows Defender/Antivirus**
4. **Try different browser**
5. **Use Docker Compose instead**

### **Get Help:**
1. **Check VS Code Output panel** for error messages
2. **Check Terminal** for build errors
3. **Check Chrome DevTools Console** for frontend errors
4. **Check Backend logs** in VS Code Debug Console

## 🎯 **Success Indicators**

### **Backend Working:**
- ✅ Builds without errors
- ✅ Starts on http://localhost:5000
- ✅ Swagger UI accessible
- ✅ Health check returns 200

### **Frontend Working:**
- ✅ npm install succeeds
- ✅ Vite dev server starts
- ✅ Chrome opens with correct URL
- ✅ React app loads

### **Full Stack Working:**
- ✅ Both services start
- ✅ API calls work from frontend
- ✅ Authentication flow works
- ✅ Breakpoints hit in both frontend and backend

## 📞 **Still Having Issues?**

If you're still having problems:

1. **Share the exact error message** from VS Code
2. **Check the Output panel** in VS Code for details
3. **Try the manual debugging method** first
4. **Use Docker Compose** as a fallback

The debugging setup should now work properly! 🚀
