using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class LocationRepository(AppDbContext context) : ILocationRepository
{
    public async Task<IReadOnlyList<Location>> GetAllAsync(string userId, CancellationToken ct = default) =>
        await context.Locations.AsNoTracking().Where(l => l.UserId == userId).OrderBy(l => l.Name).ToListAsync(ct);

    public Task<Location?> GetByIdAsync(int id, string userId, CancellationToken ct = default) =>
        context.Locations.SingleOrDefaultAsync(l => l.Id == id && l.UserId == userId, ct);

    public void Add(Location location) => context.Locations.Add(location);

    public void Remove(Location location) => context.Locations.Remove(location);
}
