using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class ItemRepository(AppDbContext context) : IItemRepository
{
    public async Task<IReadOnlyList<Item>> GetByBoxAsync(int boxId, string userId, CancellationToken ct = default) =>
        await context.Items.AsNoTracking()
            .Where(i => i.BoxId == boxId && i.Box.Location.UserId == userId)
            .OrderBy(i => i.Name)
            .ToListAsync(ct);

    public void Add(Item item) => context.Items.Add(item);
}
