using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record LocationDto(int Id, string Name, string? Address);

public record SaveLocationRequest(
    [Required, StringLength(Location.NameMaxLength)] string Name,
    [StringLength(Location.AddressMaxLength)] string? Address);
