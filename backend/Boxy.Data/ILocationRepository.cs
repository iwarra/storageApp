namespace Boxy.Data;

public interface ILocationRepository
{
    Task<IReadOnlyList<Location>> GetAllAsync(string userId, CancellationToken ct = default);

    Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default);

    void Add(Location location);

    void Remove(Location location);
}
