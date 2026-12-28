using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record ItemDto(int Id, string Name, string? Description, int Quantity);

public record ItemSearchResultDto(int Id, string Name, int Quantity, string BoxCode, string LocationName);

public record SaveItemRequest(
    [Required, StringLength(Item.NameMaxLength)] string Name,
    [StringLength(Item.DescriptionMaxLength)] string? Description,
    [Range(1, int.MaxValue)] int Quantity = 1);

public record MoveItemRequest(
    [Required] string BoxCode);
