using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Boxy.Services;

namespace Boxy.Tests.Integration;

public class BoxTests(ApiFactory factory)
    : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task AnotherUsersBoxReturns404()
    {
        var owner = await CreateUserClientAsync("owner@example.com");
        var other = await CreateUserClientAsync("other@example.com");
        var location = await CreateLocationAsync(owner, "Attic");
        var otherLocation = await CreateLocationAsync(other, "Cellar");
        var box = await CreateBoxAsync(owner, location.Id, "Winter clothes");
        var url = $"/api/boxes/{box.Code}";

        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await other.PutAsJsonAsync(url, new UpdateBoxRequest("Mine", otherLocation.Id))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await other.PostAsJsonAsync($"/api/locations/{location.Id}/boxes", new CreateBoxRequest("Mine"))).StatusCode);
        // Nor can the owner move the box into someone else's location
        Assert.Equal(HttpStatusCode.NotFound,
            (await owner.PutAsJsonAsync(url, new UpdateBoxRequest("Moved", otherLocation.Id))).StatusCode);

        Assert.Equal(
            new BoxDto(box.Code, "Winter clothes", location.Id, "Attic"),
            await owner.GetFromJsonAsync<BoxDto>(url));
    }

    [Fact]
    public async Task OwnerCanMoveAndDeleteABox()
    {
        var client = await CreateUserClientAsync("mover@example.com");
        var attic = await CreateLocationAsync(client, "Attic");
        var hallway = await CreateLocationAsync(client, "Hallway");
        var box = await CreateBoxAsync(client, attic.Id, "Gloves");
        var url = $"/api/boxes/{box.Code}";

        var update = await client.PutAsJsonAsync(url, new UpdateBoxRequest("Scarves", hallway.Id));

        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);
        Assert.Equal(
            new BoxDto(box.Code, "Scarves", hallway.Id, "Hallway"),
            await client.GetFromJsonAsync<BoxDto>(url));
        var details = await client.GetFromJsonAsync<LocationDetailsDto>($"/api/locations/{hallway.Id}");
        Assert.Equal([new BoxSummaryDto(box.Code, "Scarves")], details!.Boxes);

        Assert.Equal(HttpStatusCode.NoContent, (await client.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync(url)).StatusCode);
    }

    private async Task<HttpClient> CreateUserClientAsync(string email)
    {
        var client = factory.CreateClient();
        var credentials = new { email, password = "Passw0rd!" };
        (await client.PostAsJsonAsync("/api/auth/register", credentials)).EnsureSuccessStatusCode();
        var login = await client.PostAsJsonAsync("/api/auth/login", credentials);
        var tokens = await login.Content.ReadFromJsonAsync<Tokens>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokens!.AccessToken);
        return client;
    }

    private static async Task<LocationDto> CreateLocationAsync(HttpClient client, string name)
    {
        var response = await client.PostAsJsonAsync("/api/locations", new SaveLocationRequest(name, null));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<LocationDto>())!;
    }

    private static async Task<BoxDto> CreateBoxAsync(HttpClient client, int locationId, string name)
    {
        var response = await client.PostAsJsonAsync($"/api/locations/{locationId}/boxes", new CreateBoxRequest(name));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<BoxDto>())!;
    }

    private sealed record Tokens(string AccessToken);
}
