using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace Boxy.Tests.Integration;

public static class ApiFactoryUsers
{
    public static async Task<HttpClient> CreateUserClientAsync(this ApiFactory factory, string email)
    {
        var client = factory.CreateClient();
        var credentials = new { email, password = "Passw0rd!" };
        (await client.PostAsJsonAsync("/api/auth/register", credentials)).EnsureSuccessStatusCode();
        var login = await client.PostAsJsonAsync("/api/auth/login", credentials);
        var tokens = await login.Content.ReadFromJsonAsync<Tokens>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokens!.AccessToken);
        return client;
    }

    private sealed record Tokens(string AccessToken);
}
