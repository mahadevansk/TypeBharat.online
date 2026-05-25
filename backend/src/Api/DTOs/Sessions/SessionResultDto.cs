namespace TypeIndia.Api.DTOs.Sessions;

/// <summary>
/// Typing session result returned to API consumers.
/// Excludes: UserId (don't leak user identity), User navigation object.
/// </summary>
public class SessionResultDto
{
    public int Id { get; set; }
    public int LessonId { get; set; }
    public string LessonTitle { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public double Wpm { get; set; }
    public double Accuracy { get; set; }
    public bool IsCompleted { get; set; }
}
