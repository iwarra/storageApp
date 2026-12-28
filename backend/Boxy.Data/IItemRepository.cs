namespace Boxy.Data;

public interface IItemRepository
{
    Task<IReadOnlyList<Item>> GetByBoxAsync(int boxId, string userId, CancellationToken ct = default);

    void Add(Item item);
}
