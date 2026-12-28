using Boxy.Data;
using Boxy.Services;
using Microsoft.AspNetCore.Authentication.BearerToken;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;


var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is missing.");

builder.Services.AddRepositories(connectionString);
builder.Services.AddScoped<ILocationService, LocationService>();
builder.Services.AddScoped<IBoxService, BoxService>();
builder.Services.AddScoped<IItemService, ItemService>();
builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddIdentityApiEndpoints<IdentityUser>().AddBoxyIdentityStore();
builder.Services.AddBoxyDataProtection();
builder.Services.AddAuthorization();

// Allowed frontend origins come from configuration: "Cors:AllowedOrigins"
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(allowedOrigins)
    .AllowAnyHeader()
    .AllowAnyMethod()));

// Token lifetimes come from the "Auth" section of appsettings.json
builder.Services.Configure<BearerTokenOptions>(
    IdentityConstants.BearerScheme,
    builder.Configuration.GetSection("Auth"));

var app = builder.Build();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

await app.Services.MigrateDatabaseAsync();

app.MapGroup("/api/auth").MapIdentityApi<IdentityUser>();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/health/db", async (IDatabaseHealthService db) =>
    await db.CanConnectAsync() ? Results.Ok(new { status = "ok" }) : Results.StatusCode(503));

app.MapGet("/", () => "Hello World!");


app.MapControllers();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.Run();
