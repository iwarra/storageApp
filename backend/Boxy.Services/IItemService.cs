namespace Boxy.Services;

public interface IItemService
{
    Task<ItemDto?> CreateAsync(string boxCode, CreateItemRequest request, string userId, CancellationToken ct = default);
}
