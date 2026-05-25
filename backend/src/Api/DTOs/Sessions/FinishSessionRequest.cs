using System.ComponentModel.DataAnnotations;

namespace TypeIndia.Api.DTOs.Sessions;

public class FinishSessionRequest
{
    [Required]
    [MaxLength(5000, ErrorMessage = "TypedText must not exceed 5000 characters.")]
    public string TypedText { get; set; } = string.Empty;

    /// <summary>Duration of the session in milliseconds. Min 1s, max 1hr.</summary>
    [Required]
    [Range(1000, 3_600_000, ErrorMessage = "DurationMs must be between 1000 and 3600000.")]
    public int DurationMs { get; set; }

    [Required]
    [Range(0, int.MaxValue, ErrorMessage = "Mistakes must be zero or positive.")]
    public int Mistakes { get; set; }
}
