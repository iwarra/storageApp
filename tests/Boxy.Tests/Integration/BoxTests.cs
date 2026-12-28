using System.Net;
using System.Net.Http.Json;
using Boxy.Services;

namespace Boxy.Tests.Integration;

public class BoxTests(ApiFactory factory)
    : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task AnotherUsersBoxReturns404()
    {
        var owner = await factory.CreateUserClientAsync("owner@example.com");
        var other = await factory.CreateUserClientAsync("other@example.com");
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
        var client = await factory.CreateUserClientAsync("mover@example.com");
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

    [Fact]
    public async Task OnlyTheOwnerCanAddAndSeeItems()
    {
        var owner = await factory.CreateUserClientAsync("items@example.com");
        var other = await factory.CreateUserClientAsync("no-items@example.com");
        var location = await CreateLocationAsync(owner, "Attic");
        var box = await CreateBoxAsync(owner, location.Id, "Winter clothes");
        var url = $"/api/boxes/{box.Code}";
        var request = new CreateItemRequest(" Gloves ", null, 2);

        Assert.Equal(HttpStatusCode.NotFound,
            (await other.PostAsJsonAsync($"{url}/items", request)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,
            (await owner.PostAsJsonAsync($"{url}/items", request with { Quantity = 0 })).StatusCode);
        var response = await owner.PostAsJsonAsync($"{url}/items", request);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var item = await response.Content.ReadFromJsonAsync<ItemDto>();
        Assert.Equal(new ItemDto(item!.Id, "Gloves", null, 2), item);
        var details = await owner.GetFromJsonAsync<BoxDetailsDto>(url);
        Assert.Equal([item], details!.Items);
        Assert.Equal(HttpStatusCode.NoContent, (await owner.DeleteAsync(url)).StatusCode);
    }

    private static async Task<LocationDto> CreateLocationAsync(HttpClient client, string name)
    {
        var response = await client.PostAsJsonAsync("/api/locations", new SaveLocationRequest(name, null));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<LocationDto>())!;
    }

    private static async Task<BoxDto> CreateBoxAsync(HttpClient client, int locationId, string description)
    {
        var response = await client.PostAsJsonAsync($"/api/locations/{locationId}/boxes", new CreateBoxRequest(description));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<BoxDto>())!;
    }
}
