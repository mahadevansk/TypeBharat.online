using Xunit;
using TypeIndia.Domain.Entities;

namespace TypeIndia.Domain.UnitTests;

public class KeyboardLayoutTests
{
    [Fact]
    public void LookupChar_ExistingKey_ReturnsMappedValue()
    {
        // Arrange
        var layout = new KeyboardLayout
        {
            Mappings = new Dictionary<string, string>
            {
                {"a", "அ"},
                {"b", "ப"}
            }
        };

        // Act
        var result = layout.LookupChar("a");

        // Assert
        Assert.Equal("அ", result);
    }

    [Fact]
    public void LookupChar_NonExistingKey_ReturnsKey()
    {
        // Arrange
        var layout = new KeyboardLayout
        {
            Mappings = new Dictionary<string, string>
            {
                {"a", "அ"}
            }
        };

        // Act
        var result = layout.LookupChar("z");

        // Assert
        Assert.Equal("z", result);
    }

    [Fact]
    public void Mappings_Serialization_WorksCorrectly()
    {
        // Arrange
        var layout = new KeyboardLayout();
        var mappings = new Dictionary<string, string>
        {
            {"a", "அ"},
            {"b", "ப"}
        };

        // Act
        layout.Mappings = mappings;

        // Assert
        Assert.Equal(mappings, layout.Mappings);
    }
}
