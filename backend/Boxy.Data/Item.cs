namespace Boxy.Data;

public class Item : IHasTimestamps
{
    public const int NameMaxLength = 80;

    public const int DescriptionMaxLength = 500;

    public int Id { get; set; }

    public int BoxId { get; set; }

    public Box Box { get; set; } = null!;

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public int Quantity { get; set; } = 1;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
