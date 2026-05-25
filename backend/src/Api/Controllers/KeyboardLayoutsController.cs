using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;
using TypeIndia.Api.DTOs.Lessons;
using TypeIndia.Application.Interfaces;
using TypeIndia.Domain.Entities;

namespace TypeIndia.Api.Controllers;

[ApiController]
[Route("api/keyboard-layouts")]
public class KeyboardLayoutsController : ControllerBase
{
    private readonly IKeyboardLayoutRepository _layoutRepository;

    public KeyboardLayoutsController(IKeyboardLayoutRepository layoutRepository)
    {
        _layoutRepository = layoutRepository;
    }

    /// <summary>Get all keyboard layouts with their full key mappings.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<KeyboardLayoutDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll()
    {
        var layouts = await _layoutRepository.GetAllAsync();
        var dtos = layouts.Select(ToDto);
        return Ok(dtos);
    }

    /// <summary>Get a specific keyboard layout by ID.</summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(KeyboardLayoutDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id)
    {
        var layout = await _layoutRepository.GetByIdAsync(id);
        if (layout == null)
            return NotFound();

        return Ok(ToDto(layout));
    }

    /// <summary>Create a new keyboard layout. Requires authentication.</summary>
    [HttpPost]
    [Microsoft.AspNetCore.Authorization.Authorize]
    [ProducesResponseType(typeof(KeyboardLayoutDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateKeyboardLayoutRequest request)
    {
        var layout = new KeyboardLayout
        {
            Name = request.Name,
            Language = request.Language,
            Version = request.Version
        };
        layout.Mappings = request.Mappings;

        var created = await _layoutRepository.AddAsync(layout);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, ToDto(created));
    }

    private static KeyboardLayoutDto ToDto(KeyboardLayout layout) => new()
    {
        Id = layout.Id,
        Name = layout.Name,
        Language = layout.Language,
        Version = layout.Version,
        Mappings = layout.Mappings
    };
}

/// <summary>Request body for creating a new keyboard layout.</summary>
public class CreateKeyboardLayoutRequest
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Language { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Version { get; set; } = string.Empty;

    [Required]
    public Dictionary<string, string> Mappings { get; set; } = new();
}
