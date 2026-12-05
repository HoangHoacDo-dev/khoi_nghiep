using System.Net;
using System.Net.Http.Json;
using CareerID.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.WebUtilities;
using CareerID.Api.Auth;

namespace CareerID.IntegrationTests;

public sealed class TimelineEndpointTests
{
    [Fact]
    public async Task Owner_can_create_update_and_archive_timeline_entry_with_revisions()
    {
        using var factory = new CareerIDApiFactory();
        using var client = await CreateAuthenticatedClientAsync(factory);
        var antiforgeryToken = await GetAntiforgeryTokenAsync(client);
        SetAntiforgeryToken(client, antiforgeryToken);

        var createResponse = await client.PostAsJsonAsync(
            "/api/v1/me/timeline-entries",
            ValidEntryRequest("First version"));
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var created = await createResponse.Content.ReadFromJsonAsync<TimelineEntryResponse>();
        Assert.NotNull(created);
        Assert.Equal("Draft", created.Status);
        Assert.Equal("SelfDeclared", created.VerificationStatus);
        Assert.Equal("Private", created.Visibility);
        Assert.Equal(1, created.RevisionNumber);

        var getResponse = await client.GetAsync($"/api/v1/me/timeline-entries/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        var updateResponse = await client.PutAsJsonAsync(
            $"/api/v1/me/timeline-entries/{created.Id}",
            ValidEntryRequest("Updated version", changeNote: "Corrected project title"));
        Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

        var updated = await updateResponse.Content.ReadFromJsonAsync<TimelineEntryResponse>();
        Assert.NotNull(updated);
        Assert.Equal(2, updated.RevisionNumber);

        var revisionsAfterUpdate = await GetRevisionCountAsync(factory);
        Assert.Equal(1, revisionsAfterUpdate);

        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        var archiveResponse = await client.PatchAsJsonAsync(
            $"/api/v1/me/timeline-entries/{created.Id}/status",
            new { changeNote = "No longer current" });
        Assert.Equal(HttpStatusCode.OK, archiveResponse.StatusCode);
        var archived = await archiveResponse.Content.ReadFromJsonAsync<TimelineEntryResponse>();
        Assert.NotNull(archived);
        Assert.Equal("Archived", archived.Status);
        Assert.Equal(3, archived.RevisionNumber);

        var list = await client.GetFromJsonAsync<PagedTimelineResponse>(
            "/api/v1/me/timeline-entries?page=1&pageSize=10");
        Assert.NotNull(list);
        Assert.Empty(list.Items);
        Assert.Equal(0, list.TotalCount);
        Assert.Equal(2, await GetRevisionCountAsync(factory));
    }

    [Fact]
    public async Task Timeline_entries_are_isolated_between_users()
    {
        using var factory = new CareerIDApiFactory();
        using var ownerClient = await CreateAuthenticatedClientAsync(factory);
        using var otherClient = await CreateAuthenticatedClientAsync(factory);

        SetAntiforgeryToken(ownerClient, await GetAntiforgeryTokenAsync(ownerClient));
        var createResponse = await ownerClient.PostAsJsonAsync(
            "/api/v1/me/timeline-entries",
            ValidEntryRequest("Private work"));
        var created = await createResponse.Content.ReadFromJsonAsync<TimelineEntryResponse>();
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        Assert.NotNull(created);

        Assert.Equal(
            HttpStatusCode.NotFound,
            (await otherClient.GetAsync($"/api/v1/me/timeline-entries/{created.Id}")).StatusCode);

        SetAntiforgeryToken(otherClient, await GetAntiforgeryTokenAsync(otherClient));
        var updateResponse = await otherClient.PutAsJsonAsync(
            $"/api/v1/me/timeline-entries/{created.Id}",
            ValidEntryRequest("Attempted edit"));
        Assert.Equal(HttpStatusCode.NotFound, updateResponse.StatusCode);

        var otherUsersList = await otherClient.GetFromJsonAsync<PagedTimelineResponse>(
            "/api/v1/me/timeline-entries");
        Assert.NotNull(otherUsersList);
        Assert.Empty(otherUsersList.Items);
    }

    [Fact]
    public async Task Timeline_rejects_invalid_entry_data_and_pagination()
    {
        using var factory = new CareerIDApiFactory();
        using var client = await CreateAuthenticatedClientAsync(factory);

        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        var invalidEntry = await client.PostAsJsonAsync(
            "/api/v1/me/timeline-entries",
            ValidEntryRequest(" "));
        Assert.Equal(HttpStatusCode.BadRequest, invalidEntry.StatusCode);

        var invalidPage = await client.GetAsync("/api/v1/me/timeline-entries?page=0&pageSize=101");
        Assert.Equal(HttpStatusCode.BadRequest, invalidPage.StatusCode);
    }

    private static object ValidEntryRequest(string title, string? changeNote = null) => new
    {
        type = "PersonalProject",
        title,
        startDate = "2025-01-15",
        endDate = "2025-02-20",
        description = "A portfolio project.",
        context = "Independent learning.",
        roleDescription = "Developer",
        contribution = "Built the application.",
        outcome = "Published a working prototype.",
        academicYear = 2025,
        semester = 1,
        changeNote,
    };

    private static async Task<HttpClient> CreateAuthenticatedClientAsync(CareerIDApiFactory factory)
    {
        var client = factory.CreateClient();
        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));

        var email = $"student-{Guid.NewGuid():N}@example.test";
        const string password = "Strong!Password123";
        var registrationResponse = await client.PostAsJsonAsync(
            "/api/v1/auth/register",
            new { email, password });
        Assert.Equal(HttpStatusCode.Accepted, registrationResponse.StatusCode);

        var emailSender = factory.Services.GetRequiredService<TestEmailSender>();
        var confirmation = QueryHelpers.ParseQuery(new Uri(emailSender.ConfirmationLink!).Query);
        var confirmationResponse = await client.PostAsJsonAsync(
            "/api/v1/auth/confirm-email",
            new
            {
                userId = confirmation["userId"].ToString(),
                token = confirmation["token"].ToString(),
            });
        Assert.Equal(HttpStatusCode.NoContent, confirmationResponse.StatusCode);

        var loginResponse = await client.PostAsJsonAsync(
            "/api/v1/auth/login",
            new { email, password });
        Assert.Equal(HttpStatusCode.NoContent, loginResponse.StatusCode);

        SetAntiforgeryToken(client, await GetAntiforgeryTokenAsync(client));
        return client;
    }

    private static async Task<int> GetRevisionCountAsync(CareerIDApiFactory factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider
            .GetRequiredService<CareerIDDbContext>()
            .TimelineEntryRevisions
            .CountAsync();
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

    public sealed record TimelineEntryResponse(
        Guid Id,
        string Type,
        string Title,
        string Description,
        string Context,
        string RoleDescription,
        string Contribution,
        string Outcome,
        DateOnly StartDate,
        DateOnly? EndDate,
        int? AcademicYear,
        int? Semester,
        string Status,
        string VerificationStatus,
        string Visibility,
        int RevisionNumber,
        DateTime CreatedAtUtc,
        DateTime UpdatedAtUtc);

    public sealed record PagedTimelineResponse(
        IReadOnlyList<TimelineEntryResponse> Items,
        int Page,
        int PageSize,
        int TotalCount);
}
