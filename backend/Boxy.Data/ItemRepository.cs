using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class ItemRepository(AppDbContext context) : IItemRepository
{
    public async Task<IReadOnlyList<Item>> GetByBoxAsync(int boxId, string userId, CancellationToken ct = default) =>
        await context.Items.AsNoTracking()
            .Where(i => i.BoxId == boxId && i.Box.Location.UserId == userId)
            .OrderBy(i => i.Name)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<Item>> SearchAsync(string name, string userId, CancellationToken ct = default) =>
        await context.Items.AsNoTracking()
            .Include(i => i.Box.Location)
            .Where(i => i.Box.Location.UserId == userId && i.Name.Contains(name))
            .OrderBy(i => i.Name)
            .ToListAsync(ct);

    public Task<Item?> GetByIdAsync(int id, string userId, CancellationToken ct = default) =>
        context.Items.SingleOrDefaultAsync(i => i.Id == id && i.Box.Location.UserId == userId, ct);

    public void Add(Item item) => context.Items.Add(item);

    public void Remove(Item item) => context.Items.Remove(item);
}
