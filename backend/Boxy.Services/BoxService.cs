using Boxy.Data;

namespace Boxy.Services;

public class BoxService(IBoxRepository boxes, ILocationRepository locations, IItemRepository items, IUnitOfWork unitOfWork) : IBoxService
{
    public async Task<BoxDetailsDto?> GetByCodeAsync(string code, string userId, CancellationToken ct = default)
    {
        var box = await boxes.GetByCodeAsync(code, userId, ct);
        if (box is null)
        {
            return null;
        }

        var boxItems = await items.GetByBoxAsync(box.Id, userId, ct);
        return new BoxDetailsDto(
            box.Code,
            box.Description,
            box.LocationId,
            box.Location.Name,
            [.. boxItems.Select(i => new ItemDto(i.Id, i.Name, i.Description, i.Quantity))]);
    }

    public async Task<BoxDto?> CreateAsync(int locationId, CreateBoxRequest request, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(locationId, userId, ct);
        if (location is null)
        {
            return null;
        }

        var box = new Box { Location = location, Code = await NewCodeAsync(ct), Description = request.Description?.Trim() };
        boxes.Add(box);
        await unitOfWork.SaveChangesAsync(ct);
        return ToDto(box);
    }

    public async Task<bool> UpdateAsync(string code, UpdateBoxRequest request, string userId, CancellationToken ct = default)
    {
        var box = await boxes.GetByCodeAsync(code, userId, ct);
        if (box is null)
        {
            return false;
        }

        if (request.LocationId is int locationId && locationId != box.LocationId)
        {
            // Moving a box: the user must own the target location too
            var target = await locations.GetByIdAsync(locationId, userId, ct);
            if (target is null)
            {
                return false;
            }

            box.Location = target;
        }

        box.Description = request.Description?.Trim();
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(string code, string userId, CancellationToken ct = default)
    {
        var box = await boxes.GetByCodeAsync(code, userId, ct);
        if (box is null)
        {
            return false;
        }

        boxes.Remove(box);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    // A clash is very unlikely (32^6 codes), and the unique index is the final guard
    private async Task<string> NewCodeAsync(CancellationToken ct)
    {
        string code;
        do
        {
            code = BoxCodeGenerator.Generate();
        }
        while (await boxes.CodeExistsAsync(code, ct));

        return code;
    }

    private static BoxDto ToDto(Box box) => new(box.Code, box.Description, box.LocationId, box.Location.Name);
}
