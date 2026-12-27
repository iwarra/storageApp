using System.Security.Claims;
using Boxy.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Boxy.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/locations")]
public class LocationsController(ILocationService locations) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<LocationDto>>> GetAll(CancellationToken ct) =>
        Ok(await locations.GetAllAsync(UserId, ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<LocationDto>> GetById(int id, CancellationToken ct)
    {
        var location = await locations.GetByIdAsync(id, UserId, ct);
        return location is null ? NotFound() : location;
    }

    [HttpPost]
    public async Task<ActionResult<LocationDto>> Create(SaveLocationRequest request, CancellationToken ct)
    {
        var location = await locations.CreateAsync(request, UserId, ct);
        return CreatedAtAction(nameof(GetById), new { id = location.Id }, location);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, SaveLocationRequest request, CancellationToken ct) =>
        await locations.UpdateAsync(id, request, UserId, ct) ? NoContent() : NotFound();

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        await locations.DeleteAsync(id, UserId, ct) ? NoContent() : NotFound();
}
