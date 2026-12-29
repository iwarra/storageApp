namespace Boxy.Data;

public record LocationSummary(int Id, string Name, string? Description, int BoxCount, int ItemCount);

public interface ILocationRepository
{
    Task<IReadOnlyList<LocationSummary>> GetAllAsync(string userId, CancellationToken ct = default);

    Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default);

    Task<bool> NameExistsAsync(string name, string userId, int? exceptId = null, CancellationToken ct = default);

    void Add(Location location);

    void Remove(Location location);
}
