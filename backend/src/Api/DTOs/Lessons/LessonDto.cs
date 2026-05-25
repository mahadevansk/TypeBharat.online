namespace TypeIndia.Api.DTOs.Lessons;

/// <summary>
/// Lesson data returned to API consumers.
/// Excludes: LayoutId (internal FK), Sessions collection.
/// </summary>
public class LessonDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int Difficulty { get; set; }
    public string LayoutName { get; set; } = string.Empty;
    public string LayoutLanguage { get; set; } = string.Empty;
}
