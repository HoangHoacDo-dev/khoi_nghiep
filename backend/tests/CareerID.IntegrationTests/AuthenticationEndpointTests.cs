using System.Net;
using System.Net.Http.Json;
using CareerID.Api.Auth;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.DependencyInjection;

namespace CareerID.IntegrationTests;

public sealed class AuthenticationEndpointTests
{
    [Fact]
    public async Task Mutating_auth_request_requires_antiforgery_token()
    {
        using var factory = new CareerIDApiFactory();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email = "student@example.test",
            password = "Strong!Password123",
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Registration_requires_email_confirmation_before_login_and_logout_revokes_session()
    {
        using var factory = new CareerIDApiFactory();
        using var client = factory.CreateClient();
        var antiforgeryToken = await GetAntiforgeryTokenAsync(client);
        var email = $"student-{Guid.NewGuid():N}@example.test";
        const string password = "Strong!Password123";

        SetAntiforgeryToken(client, antiforgeryToken);
        var registerResponse = await client.PostAsJsonAsync("/api/v1/auth/register", new { email, password });

        Assert.Equal(HttpStatusCode.Accepted, registerResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/v1/auth/me")).StatusCode);

        var confirmation = GetQuery(factory.Services.GetRequiredService<TestEmailSender>().ConfirmationLink!);
        var confirmResponse = await client.PostAsJsonAsync("/api/v1/auth/confirm-email", new
        {
            userId = confirmation["userId"].ToString(),
            token = confirmation["token"].ToString(),
        });

        Assert.Equal(HttpStatusCode.NoContent, confirmResponse.StatusCode);

        var loginResponse = await client.PostAsJsonAsync("/api/v1/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.NoContent, loginResponse.StatusCode);

        var currentUser = await client.GetFromJsonAsync<AuthEndpoints.CurrentUserResponse>("/api/v1/auth/me");
        Assert.Equal(email, currentUser?.Email);
        Assert.Contains(CareerIdRoles.Customer, currentUser!.Roles);

        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        var logoutResponse = await client.PostAsync("/api/v1/auth/logout", content: null);
        Assert.Equal(HttpStatusCode.NoContent, logoutResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/v1/auth/me")).StatusCode);
    }

    [Fact]
    public async Task Registration_rejects_password_shorter_than_eight_characters()
    {
        using var factory = new CareerIDApiFactory();
        using var client = factory.CreateClient();
        var antiforgeryToken = await GetAntiforgeryTokenAsync(client);
        SetAntiforgeryToken(client, antiforgeryToken);

        var response = await client.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email = $"student-{Guid.NewGuid():N}@example.test",
            password = "123",
        });
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(problem);
        Assert.Contains("password", problem.Errors.Keys);
    }

    [Fact]
    public async Task Development_registration_allows_immediate_login_and_assigns_customer_role()
    {
        using var factory = new CareerIDApiFactory(requireEmailConfirmation: false);
        using var client = factory.CreateClient();
        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        var email = $"student-{Guid.NewGuid():N}@example.test";
        const string password = "simplepass";

        var registerResponse = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password });
        var registration = await registerResponse.Content.ReadFromJsonAsync<AuthEndpoints.RegisterResponse>();

        Assert.Equal(HttpStatusCode.Accepted, registerResponse.StatusCode);
        Assert.NotNull(registration);
        Assert.False(registration.EmailConfirmationRequired);
        Assert.Null(factory.Services.GetRequiredService<TestEmailSender>().ConfirmationLink);

        var loginResponse = await client.PostAsJsonAsync("/api/v1/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.NoContent, loginResponse.StatusCode);

        var currentUser = await client.GetFromJsonAsync<AuthEndpoints.CurrentUserResponse>("/api/v1/auth/me");
        Assert.Contains(CareerIdRoles.Customer, currentUser!.Roles);
    }

    [Fact]
    public async Task Configured_bootstrap_account_receives_admin_role()
    {
        const string password = "AdminLoginPass123";
        using var factory = new CareerIDApiFactory(
            requireEmailConfirmation: false,
            bootstrapAdminPassword: password);
        using var client = factory.CreateClient();
        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));

        var loginResponse = await client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new { email = "admin@id.local", password });
        Assert.Equal(HttpStatusCode.NoContent, loginResponse.StatusCode);

        var currentUser = await client.GetFromJsonAsync<AuthEndpoints.CurrentUserResponse>("/api/v1/auth/me");
        Assert.NotNull(currentUser);
        Assert.Contains(CareerIdRoles.Admin, currentUser.Roles);
        Assert.DoesNotContain(CareerIdRoles.Customer, currentUser.Roles);
    }

    [Fact]
    public async Task Password_reset_link_changes_password_without_revealing_unknown_accounts()
    {
        using var factory = new CareerIDApiFactory();
        using var client = factory.CreateClient();
        var antiforgeryToken = await GetAntiforgeryTokenAsync(client);
        var email = $"student-{Guid.NewGuid():N}@example.test";
        SetAntiforgeryToken(client, antiforgeryToken);

        await client.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email,
            password = "Strong!Password123",
        });
        var confirmation = GetQuery(factory.Services.GetRequiredService<TestEmailSender>().ConfirmationLink!);
        await client.PostAsJsonAsync("/api/v1/auth/confirm-email", new
        {
            userId = confirmation["userId"].ToString(),
            token = confirmation["token"].ToString(),
        });

        var unknownEmailResponse = await client.PostAsJsonAsync("/api/v1/auth/forgot-password", new
        {
            email = "missing@example.test",
        });
        var resetRequestResponse = await client.PostAsJsonAsync("/api/v1/auth/forgot-password", new { email });

        Assert.Equal(HttpStatusCode.Accepted, unknownEmailResponse.StatusCode);
        Assert.Equal(
            await unknownEmailResponse.Content.ReadAsStringAsync(),
            await resetRequestResponse.Content.ReadAsStringAsync());

        var reset = GetQuery(factory.Services.GetRequiredService<TestEmailSender>().PasswordResetLink!);
        var resetResponse = await client.PostAsJsonAsync("/api/v1/auth/reset-password", new
        {
            email,
            token = reset["token"].ToString(),
            newPassword = "Another!Password456",
        });

        Assert.Equal(HttpStatusCode.NoContent, resetResponse.StatusCode);
        Assert.Equal(
            HttpStatusCode.NoContent,
            (await client.PostAsJsonAsync("/api/v1/auth/login", new
            {
                email,
                password = "Another!Password456",
            })).StatusCode);
    }

    private static async Task<string> GetAntiforgeryTokenAsync(HttpClient client)
    {
        var response = await client.GetAsync("/api/v1/auth/csrf");
        response.EnsureSuccessStatusCode();

        var body = await response.Content.ReadFromJsonAsync<AuthEndpoints.AntiforgeryTokenResponse>();
        Assert.False(string.IsNullOrWhiteSpace(body?.RequestToken));
        return body!.RequestToken!;
    }

    private static void SetAntiforgeryToken(HttpClient client, string token)
    {
        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", token);
    }

    private static IDictionary<string, Microsoft.Extensions.Primitives.StringValues> GetQuery(string url) =>
        QueryHelpers.ParseQuery(new Uri(url).Query);

    private sealed record ValidationProblemResponse(Dictionary<string, string[]> Errors);
}
