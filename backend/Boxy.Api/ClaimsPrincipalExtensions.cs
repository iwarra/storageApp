using System.Security.Claims;

namespace Boxy.Api;

public static class ClaimsPrincipalExtensions
{
    // Only for [Authorize] endpoints, where the user always has an id
    public static string GetUserId(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier)!;
}
