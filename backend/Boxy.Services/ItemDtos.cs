using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record ItemDto(int Id, string Name, string? Description, int Quantity);

public record CreateItemRequest(
    [Required, StringLength(Item.NameMaxLength)] string Name,
    [StringLength(Item.DescriptionMaxLength)] string? Description,
    [Range(1, int.MaxValue)] int Quantity = 1);
