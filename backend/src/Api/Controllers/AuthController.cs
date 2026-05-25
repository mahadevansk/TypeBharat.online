using Microsoft.AspNetCore.Mvc;
using TypeIndia.Api.DTOs.Auth;
using TypeIndia.Application.Interfaces;

namespace TypeIndia.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>Register a new user account.</summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var token = await _authService.RegisterAsync(request.Email, request.Password);
        return Ok(new AuthResponse
        {
            Token = token,
            Email = request.Email,
            ExpiresAt = DateTime.UtcNow.AddHours(1)
        });
    }

    /// <summary>Authenticate with email and password.</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var token = await _authService.LoginAsync(request.Email, request.Password);
        if (token == null)
            return Unauthorized(new { Message = "Invalid credentials" });

        return Ok(new AuthResponse
        {
            Token = token,
            Email = request.Email,
            ExpiresAt = DateTime.UtcNow.AddHours(1)
        });
    }
}
