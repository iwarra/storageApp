using Boxy.Data;

namespace Boxy.Services;

public class LocationService(ILocationRepository repository, IUnitOfWork unitOfWork) : ILocationService
{
    public async Task<IReadOnlyList<LocationDto>> GetAllAsync(string userId, CancellationToken ct = default)
    {
        var locations = await repository.GetAllAsync(userId, ct);
        return [.. locations.Select(ToDto)]; // locations.Select(l => ToDto(l)).ToList();
    }

    public async Task<LocationDto?> GetByIdAsync(int id, string userId, CancellationToken ct = default)
    {
        var location = await repository.GetByIdAsync(id, userId, ct);
        return location is null ? null : ToDto(location);
    }

    public async Task<LocationDto> CreateAsync(SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var location = new Location { UserId = userId, Name = request.Name.Trim(), Address = request.Address };
        repository.Add(location);
        await unitOfWork.SaveChangesAsync(ct);
        return ToDto(location);
    }

    public async Task<bool> UpdateAsync(int id, SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var location = await repository.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return false;
        }

        location.Name = request.Name.Trim();
        location.Address = request.Address;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, string userId, CancellationToken ct = default)
    {
        var location = await repository.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return false;
        }

        repository.Remove(location);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static LocationDto ToDto(Location location) => new(location.Id, location.Name, location.Address);
}
