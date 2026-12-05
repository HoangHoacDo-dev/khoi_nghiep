using CareerID.Api.Auth;
using CareerID.Api.Timeline;
using CareerID.Application.Timeline;
using CareerID.Infrastructure;
using CareerID.Infrastructure.Persistence;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddIdentityCore<IdentityUser>().AddSignInManager().AddDefaultTokenProviders();
builder.Services.AddAuthentication(IdentityConstants.ApplicationScheme).AddIdentityCookies();
var requireEmailConfirmation = builder.Configuration.GetValue<bool?>("Identity:RequireConfirmedEmail")
    ?? !builder.Environment.IsDevelopment();
builder.Services.Configure<IdentityOptions>(options =>
    options.SignIn.RequireConfirmedEmail = requireEmailConfirmation);
builder.Services.AddAuthorization(options =>
    options.AddPolicy("AdminOnly", policy => policy.RequireRole(CareerIdRoles.Admin)));
builder.Services.AddScoped<TimelineEntryService>();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = ".CareerID.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
});
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = ".CareerID.Auth";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;
    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = true;
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});
builder.Services.Configure<AntiforgeryOptions>(options =>
{
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:3000"];
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();

if (builder.Configuration.GetValue("Identity:SeedRolesOnStartup", true))
{
    await IdentitySeeder.SeedAsync(app.Services, builder.Configuration, app.Logger);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    var isUnsafeMethod =
        !HttpMethods.IsGet(context.Request.Method) &&
        !HttpMethods.IsHead(context.Request.Method) &&
        !HttpMethods.IsOptions(context.Request.Method) &&
        !HttpMethods.IsTrace(context.Request.Method);

    if (context.Request.Path.StartsWithSegments("/api/v1") && isUnsafeMethod)
    {
        try
        {
            await context.RequestServices
                .GetRequiredService<IAntiforgery>()
                .ValidateRequestAsync(context);
        }
        catch (AntiforgeryValidationException)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "A valid antiforgery token is required.",
            });
            return;
        }
    }

    await next();
});

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapGet("/health/ready", CheckReadiness);
app.MapAuthEndpoints();
app.MapTimelineEndpoints();

app.Run();

static async Task<IResult> CheckReadiness(
    CareerIDDbContext db,
    ILogger<Program> logger,
    CancellationToken cancellationToken)
{
    using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
    timeout.CancelAfter(TimeSpan.FromSeconds(5));

    try
    {
        var connected = await db.Database.CanConnectAsync(timeout.Token);
        if (!connected)
        {
            logger.LogWarning("Database readiness check could not connect to SQL Server.");
        }

        return connected
            ? Results.Ok(new { status = "ready", sqlServer = "connected" })
            : Results.Json(new { status = "not_ready", sqlServer = "unavailable" }, statusCode: 503);
    }
    catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
    {
        throw;
    }
    catch (Exception exception)
    {
        logger.LogWarning(
            "Database readiness check failed ({ExceptionType}).",
            exception.GetType().Name);
        return Results.Json(new { status = "not_ready", sqlServer = "unavailable" }, statusCode: 503);
    }
}

public partial class Program { }
