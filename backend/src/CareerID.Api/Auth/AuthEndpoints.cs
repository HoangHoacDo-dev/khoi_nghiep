using System.ComponentModel.DataAnnotations;
using System.Net.Mail;
using System.Security.Claims;
using System.Text;
using CareerID.Infrastructure;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace CareerID.Api.Auth;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var auth = endpoints.MapGroup("/api/v1/auth");

        auth.MapGet("/csrf", GetAntiforgeryToken);
        auth.MapPost("/register", Register);
        auth.MapPost("/confirm-email", ConfirmEmail);
        auth.MapPost("/resend-confirmation", ResendConfirmation);
        auth.MapPost("/login", Login);
        auth.MapPost("/logout", Logout).RequireAuthorization();
        auth.MapGet("/me", GetCurrentUser).RequireAuthorization();
        auth.MapPost("/forgot-password", ForgotPassword);
        auth.MapPost("/reset-password", ResetPassword);

        return endpoints;
    }

    private static IResult GetAntiforgeryToken(HttpContext context, IAntiforgery antiforgery)
    {
        var tokens = antiforgery.GetAndStoreTokens(context);
        context.Response.Headers.CacheControl = "no-store";
        return Results.Ok(new AntiforgeryTokenResponse(tokens.RequestToken));
    }

    private static async Task<IResult> Register(
        RegisterRequest request,
        UserManager<IdentityUser> userManager,
        IOptions<IdentityOptions> identityOptions,
        ICareerIdEmailSender emailSender,
        IConfiguration configuration,
        ILoggerFactory loggerFactory)
    {
        var logger = loggerFactory.CreateLogger("CareerID.Auth");
        var email = request.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email) || !new EmailAddressAttribute().IsValid(email))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["email"] = ["Enter a valid email address."],
            });
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["password"] = ["Password is required."],
            });
        }

        var requiresEmailConfirmation = identityOptions.Value.SignIn.RequireConfirmedEmail;
        var user = new IdentityUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = !requiresEmailConfirmation,
        };
        var createResult = await userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            var duplicateEmail = createResult.Errors.Any(error =>
                error.Code is "DuplicateEmail" or "DuplicateUserName");
            if (duplicateEmail)
            {
                return Results.Problem(
                    statusCode: StatusCodes.Status409Conflict,
                    title: "An account with this email already exists.");
            }

            return Results.ValidationProblem(createResult.Errors
                .GroupBy(error => error.Code.StartsWith("Password", StringComparison.Ordinal)
                    ? "password"
                    : "email")
                .ToDictionary(
                    group => group.Key,
                    group => group.Select(error => error.Description).ToArray()));
        }

        var roleResult = await userManager.AddToRoleAsync(user, CareerIdRoles.Customer);
        if (!roleResult.Succeeded)
        {
            logger.LogError(
                "Customer role assignment failed ({ErrorCodes}).",
                string.Join(",", roleResult.Errors.Select(error => error.Code)));
            return Results.Problem(
                statusCode: StatusCodes.Status500InternalServerError,
                title: "The account was created but its customer role could not be assigned.");
        }

        if (!requiresEmailConfirmation)
        {
            return Results.Accepted(value: new RegisterResponse(
                "The account is ready to use.",
                EmailConfirmationRequired: false));
        }

        var token = await userManager.GenerateEmailConfirmationTokenAsync(user);
        var confirmationLink = BuildFrontendLink(
            configuration,
            "/confirm-email",
            new Dictionary<string, string?>
            {
                ["userId"] = user.Id,
                ["token"] = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token)),
            });

        try
        {
            await emailSender.SendConfirmationLinkAsync(email, confirmationLink);
        }
        catch (SmtpException exception)
        {
            logger.LogWarning(
                "Confirmation email delivery failed ({ExceptionType}).",
                exception.GetType().Name);
            return Results.Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "The confirmation email could not be delivered. Try again later.");
        }
        catch (InvalidOperationException exception)
        {
            logger.LogWarning(
                "Confirmation email delivery failed ({ExceptionType}).",
                exception.GetType().Name);
            return Results.Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "The confirmation email could not be delivered. Try again later.");
        }

        return Results.Accepted(value: new RegisterResponse(
            "Check your email to confirm your account.",
            EmailConfirmationRequired: true));
    }

    private static async Task<IResult> ConfirmEmail(
        ConfirmEmailRequest request,
        UserManager<IdentityUser> userManager)
    {
        if (string.IsNullOrWhiteSpace(request.UserId) || string.IsNullOrWhiteSpace(request.Token))
        {
            return InvalidConfirmation();
        }

        var user = await userManager.FindByIdAsync(request.UserId);
        if (user is null)
        {
            return InvalidConfirmation();
        }

        string token;
        try
        {
            token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(request.Token));
        }
        catch (FormatException)
        {
            return InvalidConfirmation();
        }

        var result = await userManager.ConfirmEmailAsync(user, token);
        return result.Succeeded
            ? Results.NoContent()
            : InvalidConfirmation();
    }

    private static async Task<IResult> ResendConfirmation(
        EmailRequest request,
        UserManager<IdentityUser> userManager,
        ICareerIdEmailSender emailSender,
        IConfiguration configuration,
        ILoggerFactory loggerFactory)
    {
        var logger = loggerFactory.CreateLogger("CareerID.Auth");
        var user = string.IsNullOrWhiteSpace(request.Email)
            ? null
            : await userManager.FindByEmailAsync(request.Email.Trim());

        if (user is not null && !user.EmailConfirmed && user.Email is not null)
        {
            var token = await userManager.GenerateEmailConfirmationTokenAsync(user);
            var confirmationLink = BuildFrontendLink(
                configuration,
                "/confirm-email",
                new Dictionary<string, string?>
                {
                    ["userId"] = user.Id,
                    ["token"] = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token)),
                });

            try
            {
                await emailSender.SendConfirmationLinkAsync(user.Email, confirmationLink);
            }
            catch (SmtpException exception)
            {
                logger.LogWarning(
                    "Confirmation email delivery failed ({ExceptionType}).",
                    exception.GetType().Name);
            }
            catch (InvalidOperationException exception)
            {
                logger.LogWarning(
                    "Confirmation email delivery failed ({ExceptionType}).",
                    exception.GetType().Name);
            }
        }

        return Results.Accepted(value: new
        {
            message = "If an unconfirmed account exists, a confirmation email has been sent.",
        });
    }

    private static async Task<IResult> Login(
        LoginRequest request,
        SignInManager<IdentityUser> signInManager,
        UserManager<IdentityUser> userManager)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return InvalidCredentials();
        }

        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return InvalidCredentials();
        }

        var result = await signInManager.PasswordSignInAsync(
            user,
            request.Password,
            isPersistent: false,
            lockoutOnFailure: true);

        if (result.IsLockedOut)
        {
            return Results.Problem(
                statusCode: StatusCodes.Status429TooManyRequests,
                title: "Too many sign-in attempts. Try again later.");
        }

        return result.Succeeded ? Results.NoContent() : InvalidCredentials();
    }

    private static async Task<IResult> Logout(SignInManager<IdentityUser> signInManager)
    {
        await signInManager.SignOutAsync();
        return Results.NoContent();
    }

    private static IResult GetCurrentUser(ClaimsPrincipal principal)
    {
        var userId = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        var email = principal.FindFirstValue(ClaimTypes.Email);
        var roles = principal.FindAll(ClaimTypes.Role)
            .Select(claim => claim.Value)
            .Order(StringComparer.Ordinal)
            .ToArray();
        return string.IsNullOrWhiteSpace(userId)
            ? Results.Unauthorized()
            : Results.Ok(new CurrentUserResponse(userId, email, roles));
    }

    private static async Task<IResult> ForgotPassword(
        EmailRequest request,
        UserManager<IdentityUser> userManager,
        ICareerIdEmailSender emailSender,
        IConfiguration configuration,
        ILoggerFactory loggerFactory)
    {
        var logger = loggerFactory.CreateLogger("CareerID.Auth");
        var user = string.IsNullOrWhiteSpace(request.Email)
            ? null
            : await userManager.FindByEmailAsync(request.Email.Trim());

        if (user is not null && user.EmailConfirmed && user.Email is not null)
        {
            var token = await userManager.GeneratePasswordResetTokenAsync(user);
            var resetLink = BuildFrontendLink(
                configuration,
                "/reset-password",
                new Dictionary<string, string?>
                {
                    ["email"] = user.Email,
                    ["token"] = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token)),
                });

            try
            {
                await emailSender.SendPasswordResetLinkAsync(user.Email, resetLink);
            }
            catch (SmtpException exception)
            {
                logger.LogWarning(
                    "Password reset email delivery failed ({ExceptionType}).",
                    exception.GetType().Name);
            }
            catch (InvalidOperationException exception)
            {
                logger.LogWarning(
                    "Password reset email delivery failed ({ExceptionType}).",
                    exception.GetType().Name);
            }
        }

        return Results.Accepted(value: new
        {
            message = "If a confirmed account exists, a password reset email has been sent.",
        });
    }

    private static async Task<IResult> ResetPassword(
        ResetPasswordRequest request,
        UserManager<IdentityUser> userManager)
    {
        if (string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Token) ||
            string.IsNullOrWhiteSpace(request.NewPassword))
        {
            return InvalidResetRequest();
        }

        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return InvalidResetRequest();
        }

        string token;
        try
        {
            token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(request.Token));
        }
        catch (FormatException)
        {
            return InvalidResetRequest();
        }

        var result = await userManager.ResetPasswordAsync(user, token, request.NewPassword);
        return result.Succeeded
            ? Results.NoContent()
            : Results.ValidationProblem(result.Errors
                .GroupBy(_ => "newPassword")
                .ToDictionary(
                    group => group.Key,
                    group => group.Select(error => error.Description).ToArray()));
    }

    private static string BuildFrontendLink(
        IConfiguration configuration,
        string path,
        IDictionary<string, string?> query)
    {
        var frontendUrl = configuration["Frontend:BaseUrl"] ?? "http://localhost:3000";
        return QueryHelpers.AddQueryString(frontendUrl.TrimEnd('/') + path, query);
    }

    private static IResult InvalidCredentials() =>
        Results.Problem(
            statusCode: StatusCodes.Status401Unauthorized,
            title: "Invalid email or password.");

    private static IResult InvalidConfirmation() =>
        Results.Problem(
            statusCode: StatusCodes.Status400BadRequest,
            title: "The email confirmation link is invalid or expired.");

    private static IResult InvalidResetRequest() =>
        Results.Problem(
            statusCode: StatusCodes.Status400BadRequest,
            title: "The password reset link is invalid or expired.");

    public sealed record AntiforgeryTokenResponse(string? RequestToken);
    public sealed record RegisterRequest(string? Email, string? Password);
    public sealed record ConfirmEmailRequest(string? UserId, string? Token);
    public sealed record EmailRequest(string? Email);
    public sealed record LoginRequest(string? Email, string? Password);
    public sealed record ResetPasswordRequest(string? Email, string? Token, string? NewPassword);
    /// <summary>Indicates whether registration requires email confirmation.</summary>
    public sealed record RegisterResponse(string Message, bool EmailConfirmationRequired);

    /// <summary>Represents the authenticated account and its assigned roles.</summary>
    public sealed record CurrentUserResponse(
        string UserId,
        string? Email,
        IReadOnlyList<string> Roles);
}
