using Boxy.Services;

namespace Boxy.Tests.Unit;

public class BoxCodeGeneratorTests
{
    [Fact]
    public void GeneratesSixCharactersWithoutLookAlikes()
    {
        for (var i = 0; i < 1000; i++)
        {
            var code = BoxCodeGenerator.Generate();

            Assert.Matches("^[A-HJ-NP-Z2-9]{6}$", code);
        }
    }
}
