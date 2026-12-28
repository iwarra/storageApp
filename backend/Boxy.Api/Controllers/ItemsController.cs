using System.ComponentModel.DataAnnotations;
using Boxy.Data;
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
    public async Task<ActionResult<ItemDto>> Create(string code, SaveItemRequest request, CancellationToken ct)
    {
        var item = await items.CreateAsync(code, request, User.GetUserId(), ct);
        return item is null ? NotFound() : Created((string?)null, item);
    }

    [HttpGet("items/search")]
    public Task<IReadOnlyList<ItemSearchResultDto>> Search(
        [FromQuery, Required, StringLength(Item.NameMaxLength)] string q, CancellationToken ct) =>
        items.SearchAsync(q, User.GetUserId(), ct);

    [HttpPut("items/{id:int}")]
    public async Task<IActionResult> Update(int id, SaveItemRequest request, CancellationToken ct) =>
        await items.UpdateAsync(id, request, User.GetUserId(), ct) ? NoContent() : NotFound();

    [HttpPatch("items/{id:int}/move")]
    public async Task<IActionResult> Move(int id, MoveItemRequest request, CancellationToken ct) =>
        await items.MoveAsync(id, request, User.GetUserId(), ct) ? NoContent() : NotFound();

    [HttpDelete("items/{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        await items.DeleteAsync(id, User.GetUserId(), ct) ? NoContent() : NotFound();
}
