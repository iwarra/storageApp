using Boxy.Data;

namespace Boxy.Services;

public class ItemService(IItemRepository items, IBoxRepository boxes, IUnitOfWork unitOfWork) : IItemService
{
    public async Task<ItemDto?> CreateAsync(string boxCode, CreateItemRequest request, string userId, CancellationToken ct = default)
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
}
