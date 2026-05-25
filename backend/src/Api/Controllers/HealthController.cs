using Microsoft.AspNetCore.Mvc;
using TypeIndia.Infrastructure.Data;

namespace TypeIndia.Api.Controllers;

/// <summary>
/// Health check endpoint used by Docker Compose healthcheck and monitoring.
/// GET /health
/// </summary>
[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    private readonly TypeIndiaDbContext _context;
    private readonly ILogger<HealthController> _logger;

    public HealthController(TypeIndiaDbContext context, ILogger<HealthController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>Returns the health status of the API and its database connection.</summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> GetHealth()
    {
        try
        {
            var canConnect = await _context.Database.CanConnectAsync();
            if (!canConnect)
                throw new Exception("Database ping failed");

            return Ok(new
            {
                Status = "Healthy",
                Database = "Connected",
                Timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Health check failed");
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new
            {
                Status = "Unhealthy",
                Database = "Disconnected",
                Error = ex.Message,
                Timestamp = DateTime.UtcNow
            });
        }
    }
}
