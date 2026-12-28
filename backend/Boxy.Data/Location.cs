namespace Boxy.Data;

public class Location : IHasTimestamps
{
    public const int NameMaxLength = 100;

    public const int AddressMaxLength = 200;

    public int Id { get; set; }

    public string UserId { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string? Address { get; set; }

    public List<Box> Boxes { get; set; } = [];

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
