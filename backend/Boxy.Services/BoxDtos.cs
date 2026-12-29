using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record BoxDto(string Code, string? Description, int LocationId, string LocationName);

public record BoxDetailsDto(string Code, string? Description, int LocationId, string LocationName, IReadOnlyList<ItemDto> Items);

public record BoxSummaryDto(string Code, string? Description, int ItemCount);

public record CreateBoxRequest(
    [StringLength(Box.DescriptionMaxLength)] string? Description);

public record UpdateBoxRequest(
    [StringLength(Box.DescriptionMaxLength)] string? Description,
    int? LocationId);
