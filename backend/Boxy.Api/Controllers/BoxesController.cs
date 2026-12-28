using Boxy.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Boxy.Api.Controllers;

[ApiController]
[Authorize]
[Route("api")]
public class BoxesController(IBoxService boxes) : ControllerBase
{
    [HttpGet("boxes/{code}")]
    public async Task<ActionResult<BoxDetailsDto>> GetByCode(string code, CancellationToken ct)
    {
        var box = await boxes.GetByCodeAsync(code, User.GetUserId(), ct);
        return box is null ? NotFound() : box;
    }

    [HttpPost("locations/{locationId:int}/boxes")]
    public async Task<ActionResult<BoxDto>> Create(int locationId, CreateBoxRequest request, CancellationToken ct)
    {
        var box = await boxes.CreateAsync(locationId, request, User.GetUserId(), ct);
        return box is null ? NotFound() : CreatedAtAction(nameof(GetByCode), new { code = box.Code }, box);
    }

    [HttpPut("boxes/{code}")]
    public async Task<IActionResult> Update(string code, UpdateBoxRequest request, CancellationToken ct) =>
        await boxes.UpdateAsync(code, request, User.GetUserId(), ct) ? NoContent() : NotFound();

    [HttpDelete("boxes/{code}")]
    public async Task<IActionResult> Delete(string code, CancellationToken ct) =>
        await boxes.DeleteAsync(code, User.GetUserId(), ct) ? NoContent() : NotFound();
}
