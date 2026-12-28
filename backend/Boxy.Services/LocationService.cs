using Boxy.Data;

namespace Boxy.Services;

public class LocationService(ILocationRepository locations, IBoxRepository boxes, IUnitOfWork unitOfWork) : ILocationService
{
    public async Task<IReadOnlyList<LocationDto>> GetAllAsync(string userId, CancellationToken ct = default)
    {
        var userLocations = await locations.GetAllAsync(userId, ct);
        return [.. userLocations.Select(ToDto)];
    }

    public async Task<LocationDetailsDto?> GetByIdAsync(int id, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return null;
        }

        var locationBoxes = await boxes.GetByLocationAsync(id, userId, ct);
        return new LocationDetailsDto(
            location.Id,
            location.Name,
            location.Address,
            [.. locationBoxes.Select(b => new BoxSummaryDto(b.Code, b.Name))]);
    }

    public async Task<LocationDto> CreateAsync(SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var location = new Location { UserId = userId, Name = request.Name.Trim(), Address = request.Address?.Trim() };
        locations.Add(location);
        await unitOfWork.SaveChangesAsync(ct);
        return ToDto(location);
    }

    public async Task<bool> UpdateAsync(int id, SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return false;
        }

        location.Name = request.Name.Trim();
        location.Address = request.Address?.Trim();
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return false;
        }

        locations.Remove(location);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static LocationDto ToDto(Location location) => new(location.Id, location.Name, location.Address);
}
