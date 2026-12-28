using System.ComponentModel.DataAnnotations;
using Boxy.Data;

namespace Boxy.Services;

public record BoxDto(string Code, string Name, int LocationId, string LocationName);

public record BoxSummaryDto(string Code, string Name);

public record CreateBoxRequest(
    [Required, StringLength(Box.NameMaxLength)] string Name);

public record UpdateBoxRequest(
    [Required, StringLength(Box.NameMaxLength)] string Name,
    int? LocationId);
