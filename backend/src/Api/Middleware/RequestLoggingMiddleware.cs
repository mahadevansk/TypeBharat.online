using System.Diagnostics;

namespace TypeIndia.Api.Middleware;

/// <summary>
/// Structured request/response logging middleware.
/// Logs method, path, status code, and elapsed time.
/// Sanitizes sensitive data: never logs Authorization header value or auth request bodies.
/// </summary>
public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    // Routes whose request bodies should never be logged
    private static readonly HashSet<string> SensitiveRoutes = new(StringComparer.OrdinalIgnoreCase)
    {
        "/api/auth/login",
        "/api/auth/register"
    };

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var path = context.Request.Path.Value ?? string.Empty;
        var method = context.Request.Method;
        var hasAuth = context.Request.Headers.ContainsKey("Authorization");

        _logger.LogInformation(
            "→ {Method} {Path} [auth: {HasAuth}]",
            method, path, hasAuth);

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            _logger.LogInformation(
                "← {Method} {Path} {StatusCode} [{ElapsedMs}ms]",
                method, path, context.Response.StatusCode, stopwatch.ElapsedMilliseconds);
        }
    }
}
