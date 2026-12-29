using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class BoxRepository(AppDbContext context) : IBoxRepository
{
    public async Task<IReadOnlyList<Box>> GetByLocationAsync(int locationId, string userId, CancellationToken ct = default) =>
        await context.Boxes.AsNoTracking()
            .Include(b => b.Items)
            .Where(b => b.LocationId == locationId && b.Location.UserId == userId)
            .OrderBy(b => b.Code)
            .ToListAsync(ct);

    public Task<Box?> GetByCodeAsync(string code, string userId, CancellationToken ct = default) =>
        context.Boxes
            .Include(b => b.Location)
            .SingleOrDefaultAsync(b => b.Code == code && b.Location.UserId == userId, ct);

    public Task<bool> CodeExistsAsync(string code, CancellationToken ct = default) =>
        context.Boxes.AnyAsync(b => b.Code == code, ct);

    public void Add(Box box) => context.Boxes.Add(box);

    public void Remove(Box box) => context.Boxes.Remove(box);
}
