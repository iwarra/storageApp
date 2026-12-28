namespace Boxy.Services;

public interface IItemService
{
    Task<ItemDto?> CreateAsync(string boxCode, SaveItemRequest request, string userId, CancellationToken ct = default);

    Task<IReadOnlyList<ItemSearchResultDto>> SearchAsync(string name, string userId, CancellationToken ct = default);

    Task<bool> UpdateAsync(int id, SaveItemRequest request, string userId, CancellationToken ct = default);

    Task<bool> MoveAsync(int id, MoveItemRequest request, string userId, CancellationToken ct = default);

    Task<bool> DeleteAsync(int id, string userId, CancellationToken ct = default);
}
