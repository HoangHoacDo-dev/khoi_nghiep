using CareerID.Api.Auth;
using CareerID.Infrastructure;
using CareerID.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace CareerID.IntegrationTests;

public sealed class CareerIDApiFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");
    private readonly bool _requireEmailConfirmation;
    private readonly string? _bootstrapAdminPassword;

    public CareerIDApiFactory(
        bool requireEmailConfirmation = true,
        string? bootstrapAdminPassword = null)
    {
        _requireEmailConfirmation = requireEmailConfirmation;
        _bootstrapAdminPassword = bootstrapAdminPassword;
        _connection.Open();

        using var scope = Services.CreateScope();
        scope.ServiceProvider
            .GetRequiredService<CareerIDDbContext>()
            .Database
            .EnsureCreated();

        IdentitySeeder.SeedAsync(
            scope.ServiceProvider,
            scope.ServiceProvider.GetRequiredService<IConfiguration>(),
            scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
                .CreateLogger("CareerID.IdentitySeed"))
            .GetAwaiter()
            .GetResult();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration((_, configuration) =>
            configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Identity:SeedRolesOnStartup"] = "false",
                ["Identity:RequireConfirmedEmail"] = _requireEmailConfirmation.ToString(),
                ["BootstrapAdmin:Email"] = "admin@id.local",
                ["BootstrapAdmin:Password"] = _bootstrapAdminPassword ?? string.Empty,
            }));
        builder.ConfigureServices(services =>
        {
            services.Configure<IdentityOptions>(options =>
                options.SignIn.RequireConfirmedEmail = _requireEmailConfirmation);
            services.RemoveAll<DbContextOptions<CareerIDDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<CareerIDDbContext>>();
            services.AddDbContext<CareerIDDbContext>(options => options.UseSqlite(_connection));
            services.RemoveAll<ICareerIdEmailSender>();
            services.AddSingleton<TestEmailSender>();
            services.AddSingleton<ICareerIdEmailSender>(provider =>
                provider.GetRequiredService<TestEmailSender>());
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            _connection.Dispose();
        }
    }
}

public sealed class TestEmailSender : ICareerIdEmailSender
{
    public string? ConfirmationLink { get; private set; }
    public string? PasswordResetLink { get; private set; }

    public Task SendConfirmationLinkAsync(string email, string confirmationLink)
    {
        ConfirmationLink = confirmationLink;
        return Task.CompletedTask;
    }

    public Task SendPasswordResetLinkAsync(string email, string resetLink)
    {
        PasswordResetLink = resetLink;
        return Task.CompletedTask;
    }

    public Task SendPasswordResetCodeAsync(string email, string resetCode) => Task.CompletedTask;
}
