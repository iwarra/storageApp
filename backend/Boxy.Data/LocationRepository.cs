using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class LocationRepository(AppDbContext context) : ILocationRepository
{
    public async Task<IReadOnlyList<Location>> GetAllAsync(string userId, CancellationToken ct = default) =>
        await context.Locations
            .AsNoTracking()
            .Include(l => l.Boxes)
            .ThenInclude(b => b.Items)
            .Where(l => l.UserId == userId)
            .OrderBy(l => l.Name)
            .ToListAsync(ct);

    public Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default) =>
        context.Locations.SingleOrDefaultAsync(l => l.Id == id && l.UserId == userId, ct);

    public Task<bool> NameExistsAsync(string name, string userId, int? exceptId = null, CancellationToken ct = default) =>
        context.Locations.AnyAsync(l => l.UserId == userId && l.Name == name && l.Id != exceptId, ct);

    public void Add(Location location) => context.Locations.Add(location);

    public void Remove(Location location) => context.Locations.Remove(location);
}
