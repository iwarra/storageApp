namespace Boxy.Services;

public interface IBoxService
{
    Task<BoxDetailsDto?> GetByCodeAsync(string code, string userId, CancellationToken ct = default);

    Task<BoxDto?> CreateAsync(int locationId, CreateBoxRequest request, string userId, CancellationToken ct = default);

    Task<bool> UpdateAsync(string code, UpdateBoxRequest request, string userId, CancellationToken ct = default);

    Task<bool> DeleteAsync(string code, string userId, CancellationToken ct = default);
}
