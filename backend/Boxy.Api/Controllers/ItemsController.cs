using Boxy.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Boxy.Api.Controllers;

[ApiController]
[Authorize]
[Route("api")]
public class ItemsController(IItemService items) : ControllerBase
{
    [HttpPost("boxes/{code}/items")]
    public async Task<ActionResult<ItemDto>> Create(string code, CreateItemRequest request, CancellationToken ct)
    {
        var item = await items.CreateAsync(code, request, User.GetUserId(), ct);
        return item is null ? NotFound() : Created((string?)null, item);
    }
}
