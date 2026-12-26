namespace Boxy.Data;

public interface IDatabaseHealthService
{
    Task<bool> CanConnectAsync(CancellationToken ct = default);
}
