namespace Boxy.Data;

public interface IItemRepository
{
    Task<IReadOnlyList<Item>> GetByBoxAsync(int boxId, string userId, CancellationToken ct = default);

    Task<IReadOnlyList<Item>> SearchAsync(string name, string userId, CancellationToken ct = default);

    Task<Item?> GetByIdAsync(int id, string userId, CancellationToken ct = default);

    void Add(Item item);

    void Remove(Item item);
}
