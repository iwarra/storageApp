namespace Boxy.Data;

public interface IUnitOfWork
{
    // Saves everything the repositories have changed, in one transaction
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
