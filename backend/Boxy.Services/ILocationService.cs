namespace Boxy.Services;

public interface ILocationService
{
    Task<IReadOnlyList<LocationDto>> GetAllAsync(string userId, CancellationToken ct = default);

    Task<LocationDetailsDto?> GetByIdAsync(int id, string userId, CancellationToken ct = default);

    Task<LocationDto?> CreateAsync(SaveLocationRequest request, string userId, CancellationToken ct = default);

    Task<UpdateLocationResult> UpdateAsync(int id, SaveLocationRequest request, string userId, CancellationToken ct = default);

    Task<bool> DeleteAsync(int id, string userId, CancellationToken ct = default);
}
