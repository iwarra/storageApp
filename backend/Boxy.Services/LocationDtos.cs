using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record LocationDto(int Id, string Name, string? Description, int BoxCount, int ItemCount);

public record LocationDetailsDto(int Id, string Name, string? Description, IReadOnlyList<BoxSummaryDto> Boxes);

public enum UpdateLocationResult
{
    Updated,
    NotFound,
    NameTaken,
}

public record SaveLocationRequest(
    [Required, StringLength(Location.NameMaxLength)] string Name,
    [StringLength(Location.DescriptionMaxLength)] string? Description);
