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
        Assert.Equal([new BoxSummaryDto(box.Code, "Scarves", 0)], details!.Boxes);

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
        var request = new SaveItemRequest(" Gloves ", null, 2);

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

    [Fact]
    public async Task OnlyTheOwnerCanEditMoveAndDeleteItems()
    {
        var owner = await factory.CreateUserClientAsync("edit-items@example.com");
        var other = await factory.CreateUserClientAsync("no-edit-items@example.com");
        var location = await CreateLocationAsync(owner, "Attic");
        var otherLocation = await CreateLocationAsync(other, "Cellar");
        var box = await CreateBoxAsync(owner, location.Id, "Winter clothes");
        var target = await CreateBoxAsync(owner, location.Id, "Hallway");
        var otherBox = await CreateBoxAsync(other, otherLocation.Id, "Tools");
        var created = await owner.PostAsJsonAsync($"/api/boxes/{box.Code}/items", new SaveItemRequest("Gloves", null));
        var item = (await created.Content.ReadFromJsonAsync<ItemDto>())!;
        var url = $"/api/items/{item.Id}";
        var update = new SaveItemRequest("Mittens", "Wool", 3);
        var move = new MoveItemRequest(target.Code);

        Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsJsonAsync(url, update)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.PatchAsJsonAsync($"{url}/move", move)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await owner.PatchAsJsonAsync($"{url}/move", new MoveItemRequest(otherBox.Code))).StatusCode);

        Assert.Equal(HttpStatusCode.NoContent, (await owner.PutAsJsonAsync(url, update)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await owner.PatchAsJsonAsync($"{url}/move", move)).StatusCode);
        var source = await owner.GetFromJsonAsync<BoxDetailsDto>($"/api/boxes/{box.Code}");
        Assert.Empty(source!.Items);
        var details = await owner.GetFromJsonAsync<BoxDetailsDto>($"/api/boxes/{target.Code}");
        Assert.Equal([new ItemDto(item.Id, "Mittens", "Wool", 3)], details!.Items);

        Assert.Equal(HttpStatusCode.NoContent, (await owner.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.DeleteAsync(url)).StatusCode);
    }

    [Fact]
    public async Task SearchFindsOnlyOwnItemsByName()
    {
        var owner = await factory.CreateUserClientAsync("search@example.com");
        var other = await factory.CreateUserClientAsync("no-search@example.com");
        var location = await CreateLocationAsync(owner, "Attic");
        var box = await CreateBoxAsync(owner, location.Id, "Winter clothes");
        var created = await owner.PostAsJsonAsync($"/api/boxes/{box.Code}/items", new SaveItemRequest("Ski gloves", null, 2));
        var item = (await created.Content.ReadFromJsonAsync<ItemDto>())!;
        await owner.PostAsJsonAsync($"/api/boxes/{box.Code}/items", new SaveItemRequest("Scarf", null));
        const string url = "/api/items/search?q=";

        Assert.Equal(
            [new ItemSearchResultDto(item.Id, "Ski gloves", 2, box.Code, "Attic")],
            (await owner.GetFromJsonAsync<ItemSearchResultDto[]>($"{url}GLOVE"))!);
        Assert.Single((await owner.GetFromJsonAsync<ItemSearchResultDto[]>($"{url}%20%20glove%20%20"))!);
        Assert.Empty((await owner.GetFromJsonAsync<ItemSearchResultDto[]>($"{url}%25"))!);
        Assert.Empty((await other.GetFromJsonAsync<ItemSearchResultDto[]>($"{url}glove"))!);
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.GetAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.GetAsync($"{url}%20%20")).StatusCode);
    }

    [Fact]
    public async Task LocationListCountsBoxesAndItems()
    {
        var owner = await factory.CreateUserClientAsync("counts@example.com");
        var attic = await CreateLocationAsync(owner, "Attic");
        var cellar = await CreateLocationAsync(owner, "Cellar");
        var box = await CreateBoxAsync(owner, attic.Id, "Winter clothes");
        await CreateBoxAsync(owner, attic.Id, "Tools");
        await owner.PostAsJsonAsync($"/api/boxes/{box.Code}/items", new SaveItemRequest("Gloves", null, 2));
        await owner.PostAsJsonAsync($"/api/boxes/{box.Code}/items", new SaveItemRequest("Scarf", null));

        Assert.Equal(
            [attic with { BoxCount = 2, ItemCount = 2 }, cellar],
            (await owner.GetFromJsonAsync<LocationDto[]>("/api/locations"))!);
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
