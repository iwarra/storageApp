using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Boxy.Data;

internal sealed class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<IdentityUser>(options), IDataProtectionKeyContext
{
    public DbSet<Storage> Storages => Set<Storage>();

    // Holds the Data Protection keys that sign and encrypt the bearer tokens
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();
}
