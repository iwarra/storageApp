using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace Boxy.Data;

// The EF Core parts of Identity and Data Protection need AppDbContext, which is internal.
// So they are wired up here, and Boxy.Api only calls these methods.
public static class IdentityRegistration
{
    public static IdentityBuilder AddBoxyIdentityStore(this IdentityBuilder builder)
        => builder.AddEntityFrameworkStores<AppDbContext>();

    public static IServiceCollection AddBoxyDataProtection(this IServiceCollection services)
    {
        services.AddDataProtection()
            .SetDefaultKeyLifetime(TimeSpan.FromDays(3650))
            .PersistKeysToDbContext<AppDbContext>();
        return services;
    }
}
