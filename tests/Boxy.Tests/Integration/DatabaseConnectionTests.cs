using System.Net;

namespace Boxy.Tests.Integration;

public class DatabaseConnectionTests(ApiFactory factory)
    : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task ApiCanReachTheDatabase()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/health/db");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
