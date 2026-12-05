using CareerID.Domain.Timeline;

namespace CareerID.Application.Timeline;

public sealed class TimelineEntryService(ITimelineEntryRepository repository)
{
    public async Task<PagedTimelineEntries> ListAsync(
        string ownerUserId,
        int page,
        int pageSize,
        TimelineEntryType? type,
        int? academicYear,
        CancellationToken cancellationToken)
    {
        var (items, totalCount) = await repository.ListOwnedAsync(
            ownerUserId,
            page,
            pageSize,
            type,
            academicYear,
            cancellationToken);

        return new PagedTimelineEntries(
            items.Select(ToResponse).ToArray(),
            page,
            pageSize,
            totalCount);
    }

    public async Task<TimelineEntryResponse> CreateAsync(
        string ownerUserId,
        TimelineEntryInput input,
        CancellationToken cancellationToken)
    {
        var draft = TimelineEntryDraft.Create(
            ownerUserId,
            input.Title,
            input.StartDate,
            input.EndDate);
        var entry = TimelineEntry.Create(
            draft,
            input.Type,
            input.Description,
            input.Context,
            input.RoleDescription,
            input.Contribution,
            input.Outcome,
            input.AcademicYear,
            input.Semester);

        await repository.AddAsync(entry, cancellationToken);
        return ToResponse(entry);
    }

    public async Task<TimelineEntryResponse?> GetAsync(
        string ownerUserId,
        Guid entryId,
        CancellationToken cancellationToken)
    {
        var entry = await repository.FindOwnedAsync(ownerUserId, entryId, cancellationToken);
        return entry is null ? null : ToResponse(entry);
    }

    public async Task<TimelineEntryResponse?> UpdateAsync(
        string ownerUserId,
        Guid entryId,
        TimelineEntryInput input,
        string? changeNote,
        CancellationToken cancellationToken)
    {
        var entry = await repository.FindOwnedAsync(ownerUserId, entryId, cancellationToken);
        if (entry is null || entry.Status == TimelineEntryStatus.Archived)
        {
            return null;
        }

        var draft = TimelineEntryDraft.Create(
            ownerUserId,
            input.Title,
            input.StartDate,
            input.EndDate);
        var revision = entry.CreateRevision(ownerUserId, changeNote);
        entry.Update(
            draft,
            input.Type,
            input.Description,
            input.Context,
            input.RoleDescription,
            input.Contribution,
            input.Outcome,
            input.AcademicYear,
            input.Semester);

        await repository.SaveWithRevisionAsync(entry, revision, cancellationToken);
        return ToResponse(entry);
    }

    public async Task<TimelineEntryResponse?> ArchiveAsync(
        string ownerUserId,
        Guid entryId,
        string? changeNote,
        CancellationToken cancellationToken)
    {
        var entry = await repository.FindOwnedAsync(ownerUserId, entryId, cancellationToken);
        if (entry is null)
        {
            return null;
        }

        if (entry.Status != TimelineEntryStatus.Archived)
        {
            var revision = entry.CreateRevision(ownerUserId, changeNote);
            entry.Archive();
            await repository.SaveWithRevisionAsync(entry, revision, cancellationToken);
        }

        return ToResponse(entry);
    }

    private static TimelineEntryResponse ToResponse(TimelineEntry entry) =>
        new(
            entry.Id,
            entry.Type.ToString(),
            entry.Title,
            entry.Description,
            entry.Context,
            entry.RoleDescription,
            entry.Contribution,
            entry.Outcome,
            entry.StartDate,
            entry.EndDate,
            entry.AcademicYear,
            entry.Semester,
            entry.Status.ToString(),
            entry.VerificationStatus.ToString(),
            entry.Visibility.ToString(),
            entry.RevisionNumber,
            entry.CreatedAtUtc,
            entry.UpdatedAtUtc);
}

public sealed record TimelineEntryInput(
    TimelineEntryType Type,
    string Title,
    DateOnly StartDate,
    DateOnly? EndDate,
    string? Description,
    string? Context,
    string? RoleDescription,
    string? Contribution,
    string? Outcome,
    int? AcademicYear,
    int? Semester);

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

public sealed record PagedTimelineEntries(
    IReadOnlyList<TimelineEntryResponse> Items,
    int Page,
    int PageSize,
    int TotalCount);
