using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TypeIndia.Api.DTOs.Sessions;
using TypeIndia.Application.Interfaces;
using TypeIndia.Application.UseCases;

namespace TypeIndia.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SessionsController : ControllerBase
{
    private readonly StartSessionUseCase _startSessionUseCase;
    private readonly FinishSessionUseCase _finishSessionUseCase;
    private readonly ITypingSessionRepository _sessionRepository;

    public SessionsController(
        StartSessionUseCase startSessionUseCase,
        FinishSessionUseCase finishSessionUseCase,
        ITypingSessionRepository sessionRepository)
    {
        _startSessionUseCase = startSessionUseCase;
        _finishSessionUseCase = finishSessionUseCase;
        _sessionRepository = sessionRepository;
    }

    /// <summary>Start a new typing session for the authenticated user.</summary>
    [HttpPost("start")]
    [ProducesResponseType(typeof(SessionResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> StartSession([FromBody] StartSessionRequest request)
    {
        var userId = GetCurrentUserId();
        var session = await _startSessionUseCase.ExecuteAsync(userId, request.LessonId);
        return Ok(new SessionResultDto
        {
            Id = session.Id,
            LessonId = session.LessonId,
            LessonTitle = session.Lesson?.Title ?? string.Empty,
            StartedAt = session.StartedAt,
            EndedAt = session.EndedAt,
            Wpm = session.Wpm,
            Accuracy = session.Accuracy,
            IsCompleted = session.IsCompleted
        });
    }

    /// <summary>Get all typing sessions for the authenticated user, paginated.</summary>
    [HttpGet("user")]
    [ProducesResponseType(typeof(PagedResult<SessionResultDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetUserSessions(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId();
        var sessions = await _sessionRepository.GetByUserIdAsync(userId);
        var sessionList = sessions.ToList();

        var items = sessionList
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(s => new SessionResultDto
            {
                Id = s.Id,
                LessonId = s.LessonId,
                LessonTitle = s.Lesson?.Title ?? string.Empty,
                StartedAt = s.StartedAt,
                EndedAt = s.EndedAt,
                Wpm = s.Wpm,
                Accuracy = s.Accuracy,
                IsCompleted = s.IsCompleted
            });

        return Ok(new PagedResult<SessionResultDto>
        {
            Items = items,
            TotalCount = sessionList.Count,
            Page = page,
            PageSize = pageSize
        });
    }

    /// <summary>Finish a typing session and record results.</summary>
    [HttpPost("{sessionId}/finish")]
    [ProducesResponseType(typeof(SessionResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> FinishSession(int sessionId, [FromBody] FinishSessionRequest request)
    {
        var userId = GetCurrentUserId();

        // Security fix: verify the session belongs to the current user before finishing
        var existingSession = await _sessionRepository.GetByIdAsync(sessionId);
        if (existingSession == null)
            return NotFound(new { Message = "Session not found" });

        if (existingSession.UserId != userId)
            return Forbid();

        var session = await _finishSessionUseCase.ExecuteAsync(
            sessionId, request.TypedText, request.DurationMs, request.Mistakes);

        return Ok(new SessionResultDto
        {
            Id = session.Id,
            LessonId = session.LessonId,
            LessonTitle = session.Lesson?.Title ?? string.Empty,
            StartedAt = session.StartedAt,
            EndedAt = session.EndedAt,
            Wpm = session.Wpm,
            Accuracy = session.Accuracy,
            IsCompleted = session.IsCompleted
        });
    }

    private int GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            throw new UnauthorizedAccessException("Invalid user ID in token");
        return userId;
    }
}
