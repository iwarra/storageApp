using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<IdentityUser>(options), IDataProtectionKeyContext, IUnitOfWork
{
    public DbSet<Location> Locations => Set<Location>();

    public DbSet<Box> Boxes => Set<Box>();

    public DbSet<Item> Items => Set<Item>();

    // Holds the Data Protection keys that sign and encrypt the bearer tokens
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        SetTimestamps();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        SetTimestamps();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Location>(location =>
        {
            location.Property(l => l.Name).HasMaxLength(Location.NameMaxLength);
            location.Property(l => l.Description).HasMaxLength(Location.DescriptionMaxLength);
            location.HasIndex(l => new { l.UserId, l.Name }).IsUnique();
            location.HasOne<IdentityUser>()
                .WithMany()
                .HasForeignKey(l => l.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Box>(box =>
        {
            box.Property(b => b.Description).HasMaxLength(Box.DescriptionMaxLength);
            box.Property(b => b.Code).HasMaxLength(Box.CodeLength).IsFixedLength();
            box.HasIndex(b => b.Code).IsUnique();
            box.HasOne(b => b.Location)
                .WithMany(l => l.Boxes)
                .HasForeignKey(b => b.LocationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Item>(item =>
        {
            item.Property(i => i.Name).HasMaxLength(Item.NameMaxLength);
            item.Property(i => i.Description).HasMaxLength(Item.DescriptionMaxLength);
            item.HasOne(i => i.Box)
                .WithMany(b => b.Items)
                .HasForeignKey(i => i.BoxId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private void SetTimestamps()
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<IHasTimestamps>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }
    }
}
