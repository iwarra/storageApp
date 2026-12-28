using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record LocationDto(int Id, string Name, string? Address);

public record LocationDetailsDto(int Id, string Name, string? Address, IReadOnlyList<BoxSummaryDto> Boxes);

public enum UpdateLocationResult
{
    Updated,
    NotFound,
    NameTaken,
}

public record SaveLocationRequest(
    [Required, StringLength(Location.NameMaxLength)] string Name,
    [StringLength(Location.AddressMaxLength)] string? Address);
