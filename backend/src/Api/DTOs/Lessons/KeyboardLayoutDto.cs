namespace TypeIndia.Api.DTOs.Lessons;

/// <summary>
/// Keyboard layout returned to API consumers.
/// Excludes: MappingsJson raw string (internal implementation detail).
/// </summary>
public class KeyboardLayoutDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string Version { get; set; } = string.Empty;
    public Dictionary<string, string> Mappings { get; set; } = new();
}
