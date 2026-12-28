using Boxy.Data;

namespace Boxy.Services;

public class BoxService(IBoxRepository boxes, ILocationRepository locations, IUnitOfWork unitOfWork) : IBoxService
{
    public async Task<BoxDto?> GetByCodeAsync(string code, string userId, CancellationToken ct = default)
    {
        var box = await boxes.GetByCodeAsync(code, userId, ct);
        return box is null ? null : ToDto(box);
    }

    public async Task<BoxDto?> CreateAsync(int locationId, CreateBoxRequest request, string userId, CancellationToken ct = default)
    {
        var location = await locations.GetByIdAsync(locationId, userId, ct);
        if (location is null)
        {
            return null;
        }

        var box = new Box { Location = location, Code = await NewCodeAsync(ct), Name = request.Name.Trim() };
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

        box.Name = request.Name.Trim();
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

    private static BoxDto ToDto(Box box) => new(box.Code, box.Name, box.LocationId, box.Location.Name);
}
