using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;

namespace CareerID.IntegrationTests;

public sealed class HealthEndpointTests
{
    [Fact]
    public async Task Health_reports_api_liveness_without_requiring_sql_server()
    {
        using var factory = new HealthApiFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/health");
        var body = await response.Content.ReadFromJsonAsync<HealthResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("ok", body?.Status);
    }

    [Fact]
    public async Task Readiness_returns_unavailable_when_sql_server_cannot_be_reached()
    {
        using var factory = new HealthApiFactory(
            "Server=127.0.0.1,1;Database=CareerID;Integrated Security=True;Encrypt=False;Connect Timeout=1");
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/health/ready");
        var body = await response.Content.ReadFromJsonAsync<ReadinessResponse>();

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Equal("not_ready", body?.Status);
        Assert.Equal("unavailable", body?.SqlServer);
    }

    private sealed record HealthResponse(string Status);
    private sealed record ReadinessResponse(string Status, string SqlServer);

    private sealed class HealthApiFactory(string? connectionString = null) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Identity:SeedRolesOnStartup"] = "false",
                    ["ConnectionStrings:DefaultConnection"] = connectionString ??
                        "Server=127.0.0.1,1;Database=CareerID;Integrated Security=True;Encrypt=False;Connect Timeout=1",
                }));
        }
    }
}
