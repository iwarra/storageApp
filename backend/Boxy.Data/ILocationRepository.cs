namespace Boxy.Data;

public interface ILocationRepository
{
    Task<IReadOnlyList<Location>> GetAllAsync(string userId, CancellationToken ct = default);

    Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default);

    Task<bool> NameExistsAsync(string name, string userId, int? exceptId = null, CancellationToken ct = default);

    void Add(Location location);

    void Remove(Location location);
}
