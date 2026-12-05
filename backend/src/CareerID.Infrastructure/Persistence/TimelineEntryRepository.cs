using CareerID.Application.Timeline;
using CareerID.Domain.Timeline;
using Microsoft.EntityFrameworkCore;

namespace CareerID.Infrastructure.Persistence;

public sealed class TimelineEntryRepository(CareerIDDbContext dbContext) : ITimelineEntryRepository
{
    public async Task AddAsync(TimelineEntry entry, CancellationToken cancellationToken)
    {
        dbContext.TimelineEntries.Add(entry);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<TimelineEntry> Items, int TotalCount)> ListOwnedAsync(
        string ownerUserId,
        int page,
        int pageSize,
        TimelineEntryType? type,
        int? academicYear,
        CancellationToken cancellationToken)
    {
        var query = dbContext.TimelineEntries
            .AsNoTracking()
            .Where(entry =>
                entry.OwnerUserId == ownerUserId &&
                entry.Status != TimelineEntryStatus.Archived);

        if (type.HasValue)
        {
            query = query.Where(entry => entry.Type == type.Value);
        }

        if (academicYear.HasValue)
        {
            query = query.Where(entry => entry.AcademicYear == academicYear.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var offset = (int)Math.Min((long)(page - 1) * pageSize, int.MaxValue);
        var items = await query
            .OrderByDescending(entry => entry.StartDate)
            .ThenByDescending(entry => entry.CreatedAtUtc)
            .Skip(offset)
            .Take(pageSize)
            .ToArrayAsync(cancellationToken);

        return (items, totalCount);
    }

    public Task<TimelineEntry?> FindOwnedAsync(
        string ownerUserId,
        Guid entryId,
        CancellationToken cancellationToken) =>
        dbContext.TimelineEntries.SingleOrDefaultAsync(
            entry => entry.Id == entryId && entry.OwnerUserId == ownerUserId,
            cancellationToken);

    public async Task SaveWithRevisionAsync(
        TimelineEntry entry,
        TimelineEntryRevision revision,
        CancellationToken cancellationToken)
    {
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        dbContext.TimelineEntryRevisions.Add(revision);
        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
