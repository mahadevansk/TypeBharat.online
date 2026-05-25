using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Text.Json;

namespace TypeIndia.Api.Middleware;

/// <summary>
/// Global exception handling middleware.
/// Catches all unhandled exceptions and returns RFC 7807 ProblemDetails JSON.
/// Registered as the FIRST middleware in the pipeline so it wraps everything.
/// </summary>
public class GlobalExceptionHandlerMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlerMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionHandlerMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionHandlerMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var correlationId = Guid.NewGuid().ToString();

        _logger.LogError(exception,
            "Unhandled exception [{CorrelationId}] on {Method} {Path}",
            correlationId, context.Request.Method, context.Request.Path);

        var (statusCode, title) = exception switch
        {
            ArgumentException      => (HttpStatusCode.BadRequest, "Bad Request"),
            UnauthorizedAccessException => (HttpStatusCode.Unauthorized, "Unauthorized"),
            KeyNotFoundException   => (HttpStatusCode.NotFound, "Not Found"),
            InvalidOperationException => (HttpStatusCode.Conflict, "Conflict"),
            _                      => (HttpStatusCode.InternalServerError, "An unexpected error occurred")
        };

        var problem = new ProblemDetails
        {
            Status = (int)statusCode,
            Title = title,
            Instance = context.Request.Path
        };

        // In Development: expose full exception details for debugging
        if (_environment.IsDevelopment())
        {
            problem.Detail = exception.Message;
            problem.Extensions["stackTrace"] = exception.StackTrace;
            problem.Extensions["exceptionType"] = exception.GetType().Name;
        }
        else
        {
            problem.Detail = title;
        }

        problem.Extensions["correlationId"] = correlationId;

        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/problem+json";

        var json = JsonSerializer.Serialize(problem, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}
