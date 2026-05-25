using Xunit;
using TypeIndia.Domain.Entities;

namespace TypeIndia.Domain.UnitTests;

public class LessonTests
{
    [Fact]
    public void IsValid_ValidLesson_ReturnsTrue()
    {
        // Arrange
        var lesson = new Lesson
        {
            Title = "Test Lesson",
            Content = "Test content",
            LayoutId = 1,
            Difficulty = 5
        };

        // Act
        var result = lesson.IsValid();

        // Assert
        Assert.True(result);
    }

    [Fact]
    public void IsValid_EmptyTitle_ReturnsFalse()
    {
        // Arrange
        var lesson = new Lesson
        {
            Title = "",
            Content = "Test content",
            LayoutId = 1,
            Difficulty = 5
        };

        // Act
        var result = lesson.IsValid();

        // Assert
        Assert.False(result);
    }

    [Fact]
    public void IsValid_InvalidDifficulty_ReturnsFalse()
    {
        // Arrange
        var lesson = new Lesson
        {
            Title = "Test Lesson",
            Content = "Test content",
            LayoutId = 1,
            Difficulty = 0
        };

        // Act
        var result = lesson.IsValid();

        // Assert
        Assert.False(result);
    }
}
