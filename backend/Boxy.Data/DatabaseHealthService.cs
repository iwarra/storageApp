using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class DatabaseHealthService(AppDbContext db) : IDatabaseHealthService
{
    public Task<bool> CanConnectAsync(CancellationToken ct = default) => db.Database.CanConnectAsync(ct);
}
