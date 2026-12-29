using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class LocationRepository(AppDbContext context) : ILocationRepository
{
    public async Task<IReadOnlyList<LocationSummary>> GetAllAsync(string userId, CancellationToken ct = default) =>
        await context.Locations
            .Where(l => l.UserId == userId)
            .OrderBy(l => l.Name)
            .Select(l => new LocationSummary(
                l.Id,
                l.Name,
                l.Description,
                l.Boxes.Count,
                l.Boxes.SelectMany(b => b.Items).Count()))
            .ToListAsync(ct);

    public Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default) =>
        context.Locations.SingleOrDefaultAsync(l => l.Id == id && l.UserId == userId, ct);

    public Task<bool> NameExistsAsync(string name, string userId, int? exceptId = null, CancellationToken ct = default) =>
        context.Locations.AnyAsync(l => l.UserId == userId && l.Name == name && l.Id != exceptId, ct);

    public void Add(Location location) => context.Locations.Add(location);

    public void Remove(Location location) => context.Locations.Remove(location);
}
