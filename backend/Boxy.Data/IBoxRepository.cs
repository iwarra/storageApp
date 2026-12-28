namespace Boxy.Data;

public interface IBoxRepository
{
    Task<IReadOnlyList<Box>> GetByLocationAsync(int locationId, string userId, CancellationToken ct = default);

    // Includes the box's location
    Task<Box?> GetByCodeAsync(string code, string userId, CancellationToken ct = default);

    // Looks at every user's boxes, because codes are unique across the app
    Task<bool> CodeExistsAsync(string code, CancellationToken ct = default);

    void Add(Box box);

    void Remove(Box box);
}
