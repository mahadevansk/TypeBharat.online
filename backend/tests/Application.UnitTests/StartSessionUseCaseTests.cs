using Moq;
using TypeIndia.Application.Interfaces;
using TypeIndia.Application.UseCases;
using TypeIndia.Domain.Entities;

namespace TypeIndia.Application.UnitTests;

public class StartSessionUseCaseTests
{
    [Fact]
    public async Task ExecuteAsync_ValidLesson_ReturnsSession()
    {
        // Arrange
        var mockSessionRepository = new Mock<ITypingSessionRepository>();
        var mockLessonRepository = new Mock<ILessonRepository>();
        
        var lesson = new Lesson { Id = 1, Title = "Test Lesson" };
        mockLessonRepository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(lesson);
        
        var capturedSession = new TypingSession();
        mockSessionRepository.Setup(r => r.AddAsync(It.IsAny<TypingSession>()))
                           .Callback<TypingSession>(s => capturedSession = s)
                           .ReturnsAsync(capturedSession);

        var useCase = new StartSessionUseCase(mockSessionRepository.Object, mockLessonRepository.Object);

        // Act
        var result = await useCase.ExecuteAsync(1, 1);

        // Assert
        Assert.Equal(1, result.UserId);
        Assert.Equal(1, result.LessonId);
        Assert.True(result.StartedAt <= DateTime.UtcNow);
        Assert.Equal(0, result.Wpm);
        Assert.Equal(0, result.Accuracy);
        
        mockSessionRepository.Verify(r => r.AddAsync(It.IsAny<TypingSession>()), Times.Once);
    }

    [Fact]
    public async Task ExecuteAsync_LessonNotFound_ThrowsArgumentException()
    {
        // Arrange
        var mockSessionRepository = new Mock<ITypingSessionRepository>();
        var mockLessonRepository = new Mock<ILessonRepository>();
        
        mockLessonRepository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync((Lesson?)null);

        var useCase = new StartSessionUseCase(mockSessionRepository.Object, mockLessonRepository.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => useCase.ExecuteAsync(1, 1));
    }
}
