using System.Security.Claims;
using CareerID.Application.Timeline;
using CareerID.Domain.Timeline;

namespace CareerID.Api.Timeline;

public static class TimelineEndpoints
{
    public static IEndpointRouteBuilder MapTimelineEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var timeline = endpoints
            .MapGroup("/api/v1/me/timeline-entries")
            .RequireAuthorization();

        timeline.MapGet("", List);
        timeline.MapPost("", Create);
        timeline.MapGet("/{entryId:guid}", Get);
        timeline.MapPut("/{entryId:guid}", Update);
        timeline.MapPatch("/{entryId:guid}/status", Archive);

        return endpoints;
    }

    private static async Task<IResult> List(
        int? page,
        int? pageSize,
        string? type,
        int? academicYear,
        ClaimsPrincipal principal,
        TimelineEntryService service,
        CancellationToken cancellationToken)
    {
        var errors = new Dictionary<string, string[]>();
        var pageNumber = page ?? 1;
        var requestedPageSize = pageSize ?? 20;

        if (pageNumber < 1)
        {
            errors["page"] = ["Page must be greater than zero."];
        }

        if (requestedPageSize is < 1 or > 100)
        {
            errors["pageSize"] = ["Page size must be between 1 and 100."];
        }

        if (academicYear is <= 0)
        {
            errors["academicYear"] = ["Academic year must be greater than zero."];
        }

        TimelineEntryType? entryType = null;
        if (!string.IsNullOrWhiteSpace(type))
        {
            if (!TryParseEntryType(type, out var parsedType))
            {
                errors["type"] = ["Entry type is invalid."];
            }
            else
            {
                entryType = parsedType;
            }
        }

        if (errors.Count > 0)
        {
            return Results.ValidationProblem(errors);
        }

        var userId = GetUserId(principal);
        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var result = await service.ListAsync(
            userId,
            pageNumber,
            requestedPageSize,
            entryType,
            academicYear,
            cancellationToken);
        return Results.Ok(result);
    }

    private static async Task<IResult> Create(
        TimelineEntryRequest request,
        ClaimsPrincipal principal,
        TimelineEntryService service,
        CancellationToken cancellationToken)
    {
        var validation = Validate(request);
        if (validation.Errors.Count > 0)
        {
            return Results.ValidationProblem(validation.Errors);
        }

        var userId = GetUserId(principal);
        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var entry = await service.CreateAsync(userId, validation.Input!, cancellationToken);
        return Results.Created($"/api/v1/me/timeline-entries/{entry.Id}", entry);
    }

    private static async Task<IResult> Get(
        Guid entryId,
        ClaimsPrincipal principal,
        TimelineEntryService service,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var entry = await service.GetAsync(userId, entryId, cancellationToken);
        return entry is null ? Results.NotFound() : Results.Ok(entry);
    }

    private static async Task<IResult> Update(
        Guid entryId,
        TimelineEntryRequest request,
        ClaimsPrincipal principal,
        TimelineEntryService service,
        CancellationToken cancellationToken)
    {
        var validation = Validate(request);
        if (validation.Errors.Count > 0)
        {
            return Results.ValidationProblem(validation.Errors);
        }

        var userId = GetUserId(principal);
        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var entry = await service.UpdateAsync(
            userId,
            entryId,
            validation.Input!,
            request.ChangeNote,
            cancellationToken);
        return entry is null ? Results.NotFound() : Results.Ok(entry);
    }

    private static async Task<IResult> Archive(
        Guid entryId,
        ArchiveTimelineEntryRequest request,
        ClaimsPrincipal principal,
        TimelineEntryService service,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId(principal);
        if (userId is null)
        {
            return Results.Unauthorized();
        }

        var entry = await service.ArchiveAsync(
            userId,
            entryId,
            request.ChangeNote,
            cancellationToken);
        return entry is null ? Results.NotFound() : Results.Ok(entry);
    }

    private static (TimelineEntryInput? Input, Dictionary<string, string[]> Errors) Validate(
        TimelineEntryRequest request)
    {
        var errors = new Dictionary<string, string[]>();
        if (!TryParseEntryType(request.Type, out var type))
        {
            errors["type"] = ["A valid entry type is required."];
        }

        var title = request.Title?.Trim();
        if (string.IsNullOrWhiteSpace(title))
        {
            errors["title"] = ["Title is required."];
        }

        if (!request.StartDate.HasValue)
        {
            errors["startDate"] = ["Start date is required."];
        }

        if (request.StartDate.HasValue &&
            request.EndDate.HasValue &&
            request.EndDate.Value < request.StartDate.Value)
        {
            errors["endDate"] = ["End date cannot be earlier than start date."];
        }

        if (request.AcademicYear is <= 0)
        {
            errors["academicYear"] = ["Academic year must be greater than zero."];
        }

        if (request.Semester is <= 0)
        {
            errors["semester"] = ["Semester must be greater than zero."];
        }

        if (errors.Count > 0)
        {
            return (null, errors);
        }

        return (new TimelineEntryInput(
            type,
            title!,
            request.StartDate!.Value,
            request.EndDate,
            request.Description,
            request.Context,
            request.RoleDescription,
            request.Contribution,
            request.Outcome,
            request.AcademicYear,
            request.Semester), errors);
    }

    private static bool TryParseEntryType(string? value, out TimelineEntryType entryType)
    {
        entryType = default;
        if (string.IsNullOrWhiteSpace(value) ||
            !Enum.GetNames<TimelineEntryType>().Contains(value, StringComparer.OrdinalIgnoreCase))
        {
            return false;
        }

        return Enum.TryParse(value, ignoreCase: true, out entryType);
    }

    private static string? GetUserId(ClaimsPrincipal principal) =>
        principal.FindFirstValue(ClaimTypes.NameIdentifier);

    public sealed record TimelineEntryRequest(
        string? Type,
        string? Title,
        DateOnly? StartDate,
        DateOnly? EndDate,
        string? Description,
        string? Context,
        string? RoleDescription,
        string? Contribution,
        string? Outcome,
        int? AcademicYear,
        int? Semester,
        string? ChangeNote = null);

    public sealed record ArchiveTimelineEntryRequest(string? ChangeNote);
}
