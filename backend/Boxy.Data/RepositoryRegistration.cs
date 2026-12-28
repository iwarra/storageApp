using System.Data.SqlTypes;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Boxy.Data;

public static class RepositoryRegistration
{
    // An extension method
    public static IServiceCollection AddRepositories(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<AppDbContext>(options =>
        options.UseSqlServer(connectionString,
            sqlOptions => sqlOptions.EnableRetryOnFailure()));

        // The same scoped instance as the repositories use, so one save covers all their changes
        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<AppDbContext>());

        services.AddScoped<ILocationRepository, LocationRepository>();
        services.AddScoped<IBoxRepository, BoxRepository>();
        services.AddScoped<IItemRepository, ItemRepository>();

        services.AddScoped<IDatabaseHealthService, DatabaseHealthService>();

        return services;
    }


    //scoped service: AppDbContext is scoped, and at startup there's no HTTP request to provide a scope, so we make one - runs after build in program.cs
    public static async Task MigrateDatabaseAsync(this IServiceProvider services, CancellationToken ct = default)
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await context.Database.MigrateAsync(ct);
    }
}