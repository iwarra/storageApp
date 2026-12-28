using Boxy.Data;

namespace Boxy.Services;

public class ItemService(IItemRepository items, IBoxRepository boxes, IUnitOfWork unitOfWork) : IItemService
{
    public async Task<ItemDto?> CreateAsync(string boxCode, SaveItemRequest request, string userId, CancellationToken ct = default)
    {
        var box = await boxes.GetByCodeAsync(boxCode, userId, ct);
        if (box is null)
        {
            return null;
        }

        var item = new Item
        {
            Box = box,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Quantity = request.Quantity,
        };
        items.Add(item);
        await unitOfWork.SaveChangesAsync(ct);
        return new ItemDto(item.Id, item.Name, item.Description, item.Quantity);
    }

    public async Task<IReadOnlyList<ItemSearchResultDto>> SearchAsync(string name, string userId, CancellationToken ct = default)
    {
        var found = await items.SearchAsync(name.Trim(), userId, ct);
        return [.. found.Select(i => new ItemSearchResultDto(i.Id, i.Name, i.Quantity, i.Box.Code, i.Box.Location.Name))];
    }

    public async Task<bool> UpdateAsync(int id, SaveItemRequest request, string userId, CancellationToken ct = default)
    {
        var item = await items.GetByIdAsync(id, userId, ct);
        if (item is null)
        {
            return false;
        }

        item.Name = request.Name.Trim();
        item.Description = request.Description?.Trim();
        item.Quantity = request.Quantity;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> MoveAsync(int id, MoveItemRequest request, string userId, CancellationToken ct = default)
    {
        var item = await items.GetByIdAsync(id, userId, ct);
        var target = await boxes.GetByCodeAsync(request.BoxCode, userId, ct);
        if (item is null || target is null)
        {
            return false;
        }

        item.Box = target;
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, string userId, CancellationToken ct = default)
    {
        var item = await items.GetByIdAsync(id, userId, ct);
        if (item is null)
        {
            return false;
        }

        items.Remove(item);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }
}
