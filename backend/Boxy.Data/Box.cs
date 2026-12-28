namespace Boxy.Data;

public class Box : IHasTimestamps
{
    public const int DescriptionMaxLength = 1000;

    public const int CodeLength = 6;

    public int Id { get; set; }

    public int LocationId { get; set; }

    public Location Location { get; set; } = null!;

    public string Code { get; set; } = string.Empty;

    public string? Description { get; set; }

    public List<Item> Items { get; set; } = [];

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
