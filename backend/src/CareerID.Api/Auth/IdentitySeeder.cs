using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CareerID.Api.Auth;

public static class IdentitySeeder
{
    public static async Task SeedAsync(
        IServiceProvider services,
        IConfiguration configuration,
        ILogger logger,
        CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var scopedServices = scope.ServiceProvider;
        var roleManager = scopedServices.GetRequiredService<RoleManager<IdentityRole>>();

        await EnsureRoleAsync(roleManager, CareerIdRoles.Admin);
        await EnsureRoleAsync(roleManager, CareerIdRoles.Customer);

        var email = configuration["BootstrapAdmin:Email"]?.Trim();
        var password = configuration["BootstrapAdmin:Password"];
        var userManager = scopedServices.GetRequiredService<UserManager<IdentityUser>>();
        if (string.IsNullOrWhiteSpace(password))
        {
            logger.LogWarning(
                "Bootstrap admin password is not configured; no admin account was created.");
            await AssignCustomerRolesAsync(userManager, cancellationToken);
            return;
        }

        if (string.IsNullOrWhiteSpace(email) ||
            !new EmailAddressAttribute().IsValid(email))
        {
            throw new InvalidOperationException(
                "Set a valid BootstrapAdmin:Email and a BootstrapAdmin:Password in local secrets.");
        }

        var admin = await userManager.FindByEmailAsync(email);
        if (admin is null)
        {
            admin = new IdentityUser
            {
                UserName = email,
                Email = email,
                EmailConfirmed = true,
            };

            var createResult = await userManager.CreateAsync(admin, password);
            EnsureSucceeded(createResult, "The bootstrap admin account could not be created.");
        }
        else if (!admin.EmailConfirmed)
        {
            admin.EmailConfirmed = true;
            var confirmResult = await userManager.UpdateAsync(admin);
            EnsureSucceeded(confirmResult, "The bootstrap admin email could not be confirmed.");
        }

        var roles = await userManager.GetRolesAsync(admin);
        if (roles.Contains(CareerIdRoles.Customer, StringComparer.Ordinal))
        {
            var removeResult = await userManager.RemoveFromRoleAsync(admin, CareerIdRoles.Customer);
            EnsureSucceeded(removeResult, "The bootstrap admin customer role could not be removed.");
        }

        if (!await userManager.IsInRoleAsync(admin, CareerIdRoles.Admin))
        {
            var addResult = await userManager.AddToRoleAsync(admin, CareerIdRoles.Admin);
            EnsureSucceeded(addResult, "The bootstrap admin role could not be assigned.");
        }

        await AssignCustomerRolesAsync(userManager, cancellationToken);
    }

    private static async Task AssignCustomerRolesAsync(
        UserManager<IdentityUser> userManager,
        CancellationToken cancellationToken)
    {
        var usersWithoutRoles = await userManager.Users
            .OrderBy(user => user.Id)
            .ToListAsync(cancellationToken);
        foreach (var user in usersWithoutRoles)
        {
            if (await userManager.GetRolesAsync(user) is { Count: 0 })
            {
                var addCustomerResult = await userManager.AddToRoleAsync(user, CareerIdRoles.Customer);
                EnsureSucceeded(addCustomerResult, "A customer role could not be assigned.");
            }
        }
    }

    private static async Task EnsureRoleAsync(
        RoleManager<IdentityRole> roleManager,
        string roleName)
    {
        if (await roleManager.RoleExistsAsync(roleName))
        {
            return;
        }

        var result = await roleManager.CreateAsync(new IdentityRole(roleName));
        EnsureSucceeded(result, $"The {roleName} role could not be created.");
    }

    private static void EnsureSucceeded(IdentityResult result, string message)
    {
        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                $"{message} {string.Join("; ", result.Errors.Select(error => error.Description))}");
        }
    }
}
