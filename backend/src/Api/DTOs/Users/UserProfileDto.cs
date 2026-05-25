namespace TypeIndia.Api.DTOs.Users;

/// <summary>
/// User profile returned to API consumers.
/// Excludes: PasswordHash (NEVER exposed), Roles raw string (IsAdmin computed bool instead).
/// </summary>
public class UserProfileDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public bool IsAdmin { get; set; }
    public int TotalSessions { get; set; }
    public double BestWpm { get; set; }
    public double AverageWpm { get; set; }
}
