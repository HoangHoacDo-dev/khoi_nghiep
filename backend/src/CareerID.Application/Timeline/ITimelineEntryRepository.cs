using CareerID.Domain.Timeline;

namespace CareerID.Application.Timeline;

public interface ITimelineEntryRepository
{
    Task AddAsync(TimelineEntry entry, CancellationToken cancellationToken);

    Task<(IReadOnlyList<TimelineEntry> Items, int TotalCount)> ListOwnedAsync(
        string ownerUserId,
        int page,
        int pageSize,
        TimelineEntryType? type,
        int? academicYear,
        CancellationToken cancellationToken);

    Task<TimelineEntry?> FindOwnedAsync(
        string ownerUserId,
        Guid entryId,
        CancellationToken cancellationToken);

    Task SaveWithRevisionAsync(
        TimelineEntry entry,
        TimelineEntryRevision revision,
        CancellationToken cancellationToken);
}
