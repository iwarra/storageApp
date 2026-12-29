using Boxy.Data;

namespace Boxy.Services;

public class LocationService(ILocationRepository locations, IBoxRepository boxes, IUnitOfWork unitOfWork) : ILocationService
{
    public async Task<IReadOnlyList<LocationDto>> GetAllAsync(string userId, CancellationToken ct = default)
    {
        var summaries = await locations.GetAllAsync(userId, ct);
        return [.. summaries.Select(s => new LocationDto(s.Id, s.Name, s.Description, s.BoxCount, s.ItemCount))];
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
            location.Description,
            [.. locationBoxes.Select(b => new BoxSummaryDto(b.Code, b.Description, b.Items.Count))]);
    }

    public async Task<LocationDto?> CreateAsync(SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var name = request.Name.Trim();
        if (await locations.NameExistsAsync(name, userId, ct: ct))
        {
            return null;
        }

        var location = new Location { UserId = userId, Name = name, Description = request.Description?.Trim() };
        locations.Add(location);
        await unitOfWork.SaveChangesAsync(ct);
        return new LocationDto(location.Id, location.Name, location.Description, 0, 0);
    }

    public async Task<UpdateLocationResult> UpdateAsync(int id, SaveLocationRequest request, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(id, userId, ct);
        if (location is null)
        {
            return UpdateLocationResult.NotFound;
        }

        var name = request.Name.Trim();
        if (await locations.NameExistsAsync(name, userId, id, ct))
        {
            return UpdateLocationResult.NameTaken;
        }

        location.Name = name;
        location.Description = request.Description?.Trim();
        await unitOfWork.SaveChangesAsync(ct);
        return UpdateLocationResult.Updated;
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
}
