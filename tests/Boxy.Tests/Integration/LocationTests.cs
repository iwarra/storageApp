using System.Net;
using System.Net.Http.Json;
using Boxy.Services;

namespace Boxy.Tests.Integration;

public class LocationTests(ApiFactory factory)
    : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task LocationNamesAreUniquePerUser()
    {
        var owner = await factory.CreateUserClientAsync("names@example.com");
        var other = await factory.CreateUserClientAsync("other-names@example.com");

        var garage = await PostAsync(owner, "Garage");
        var attic = await PostAsync(owner, "Attic");
        var atticUrl = attic.Headers.Location;

        Assert.Equal(HttpStatusCode.Created, garage.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await PostAsync(owner, " garage ")).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await PostAsync(other, "Garage")).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict,
            (await owner.PutAsJsonAsync(atticUrl, new SaveLocationRequest("Garage", null))).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent,
            (await owner.PutAsJsonAsync(atticUrl, new SaveLocationRequest("Attic", "Main street 1"))).StatusCode);
    }

    private static Task<HttpResponseMessage> PostAsync(HttpClient client, string name) =>
        client.PostAsJsonAsync("/api/locations", new SaveLocationRequest(name, null));
}
