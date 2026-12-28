namespace Boxy.Data;

public class Box : IHasTimestamps
{
    public const int NameMaxLength = 100;

    public const int CodeLength = 6;

    public int Id { get; set; }

    public int LocationId { get; set; }

    public Location Location { get; set; } = null!;

    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
