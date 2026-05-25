using System.ComponentModel.DataAnnotations;

namespace TypeIndia.Api.DTOs.Sessions;

public class StartSessionRequest
{
    [Required]
    [Range(1, int.MaxValue, ErrorMessage = "LessonId must be a positive integer.")]
    public int LessonId { get; set; }
}
