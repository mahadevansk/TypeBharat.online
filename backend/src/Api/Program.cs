using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using TypeIndia.Api.Middleware;
using TypeIndia.Application.Interfaces;
using TypeIndia.Application.UseCases;
using TypeIndia.Infrastructure.Data;
using TypeIndia.Infrastructure.Repositories;
using TypeIndia.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Database
builder.Services.AddDbContext<TypeIndiaDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    if (builder.Environment.IsDevelopment())
    {
        options.UseSqlite(connectionString);
    }
    else
    {
        options.UseNpgsql(connectionString);
    }
});

// Repositories
builder.Services.AddScoped<IKeyboardLayoutRepository, KeyboardLayoutRepository>();
builder.Services.AddScoped<ILessonRepository, LessonRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ITypingSessionRepository, TypingSessionRepository>();

// Services
builder.Services.AddScoped<IAuthService, AuthService>();

// Use Cases
builder.Services.AddScoped<StartSessionUseCase>();
builder.Services.AddScoped<FinishSessionUseCase>();

// JWT Authentication
var jwtSecret = builder.Configuration["JWT:Secret"] ?? throw new InvalidOperationException("JWT:Secret not configured");
var key = Encoding.UTF8.GetBytes(jwtSecret);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = true,
            ValidIssuer = "TypeIndia",
            ValidateAudience = true,
            ValidAudience = "TypeIndia",
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// CORS — configured from environment to allow production domains
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:3000", "http://localhost:5173" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowConfiguredOrigins", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// ─── Middleware pipeline (ORDER IS IMPORTANT) ─────────────────────────────────
// 1. Global exception handler — must be FIRST to catch all downstream exceptions
app.UseMiddleware<GlobalExceptionHandlerMiddleware>();

// 2. Request/response logging
app.UseMiddleware<RequestLoggingMiddleware>();

// 3. Swagger — development only
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 4. CORS — before auth so preflight requests are handled
app.UseCors("AllowConfiguredOrigins");

// 5. Authentication & Authorization
app.UseAuthentication();
app.UseAuthorization();

// 6. Controllers
app.MapControllers();
// ─────────────────────────────────────────────────────────────────────────────

// Database migration and seeding
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<TypeIndiaDbContext>();

    if (app.Environment.IsDevelopment())
    {
        await context.Database.EnsureCreatedAsync();
    }
    else
    {
        await context.Database.MigrateAsync();
    }

    await Seeder.SeedAsync(context);
}

app.Run();
