using Microsoft.AspNetCore.Mvc;
using TypeIndia.Api.DTOs.Lessons;
using TypeIndia.Application.Interfaces;

namespace TypeIndia.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LessonsController : ControllerBase
{
    private readonly ILessonRepository _lessonRepository;

    public LessonsController(ILessonRepository lessonRepository)
    {
        _lessonRepository = lessonRepository;
    }

    /// <summary>Get all lessons with their keyboard layout information.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<LessonDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll()
    {
        var lessons = await _lessonRepository.GetAllAsync();
        var dtos = lessons.Select(l => new LessonDto
        {
            Id = l.Id,
            Title = l.Title,
            Content = l.Content,
            Difficulty = l.Difficulty,
            LayoutName = l.Layout?.Name ?? string.Empty,
            LayoutLanguage = l.Layout?.Language ?? string.Empty
        });
        return Ok(dtos);
    }

    /// <summary>Get a specific lesson by ID.</summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(LessonDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id)
    {
        var lesson = await _lessonRepository.GetByIdAsync(id);
        if (lesson == null)
            return NotFound();

        return Ok(new LessonDto
        {
            Id = lesson.Id,
            Title = lesson.Title,
            Content = lesson.Content,
            Difficulty = lesson.Difficulty,
            LayoutName = lesson.Layout?.Name ?? string.Empty,
            LayoutLanguage = lesson.Layout?.Language ?? string.Empty
        });
    }
}
