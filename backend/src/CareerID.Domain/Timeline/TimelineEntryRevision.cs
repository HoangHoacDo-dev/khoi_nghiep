namespace CareerID.Domain.Timeline;

public sealed class TimelineEntryRevision(
    Guid id,
    Guid timelineEntryId,
    int revisionNumber,
    string snapshotJson,
    string changedByUserId,
    DateTime changedAtUtc,
    string? changeNote)
{
    private TimelineEntryRevision()
        : this(Guid.Empty, Guid.Empty, 0, string.Empty, string.Empty, DateTime.MinValue, null)
    {
    }

    public Guid Id { get; private set; } = id;
    public Guid TimelineEntryId { get; private set; } = timelineEntryId;
    public int RevisionNumber { get; private set; } = revisionNumber;
    public string SnapshotJson { get; private set; } = snapshotJson;
    public string ChangedByUserId { get; private set; } = changedByUserId;
    public DateTime ChangedAtUtc { get; private set; } = changedAtUtc;
    public string? ChangeNote { get; private set; } = changeNote;
}
