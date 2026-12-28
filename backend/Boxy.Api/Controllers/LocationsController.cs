using Boxy.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Boxy.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/locations")]
public class LocationsController(ILocationService locations) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<LocationDto>>> GetAll(CancellationToken ct) =>
        Ok(await locations.GetAllAsync(User.GetUserId(), ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<LocationDetailsDto>> GetById(int id, CancellationToken ct)
    {
        var location = await locations.GetByIdAsync(id, User.GetUserId(), ct);
        return location is null ? NotFound() : location;
    }

    [HttpPost]
    public async Task<ActionResult<LocationDto>> Create(SaveLocationRequest request, CancellationToken ct)
    {
        var location = await locations.CreateAsync(request, User.GetUserId(), ct);
        return location is null ? NameTaken() : CreatedAtAction(nameof(GetById), new { id = location.Id }, location);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, SaveLocationRequest request, CancellationToken ct) =>
        await locations.UpdateAsync(id, request, User.GetUserId(), ct) switch
        {
            UpdateLocationResult.Updated => NoContent(),
            UpdateLocationResult.NameTaken => NameTaken(),
            _ => NotFound(),
        };

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) =>
        await locations.DeleteAsync(id, User.GetUserId(), ct) ? NoContent() : NotFound();

    private ObjectResult NameTaken() =>
        Problem(statusCode: StatusCodes.Status409Conflict, detail: "You already have a location with that name.");
}
