namespace CareerID.Domain.Timeline;

public enum TimelineEntryVisibility
{
    Private,
    SelectedShare,
}

public enum TimelineEntryVerificationStatus
{
    SelfDeclared,
    EvidenceAttached,
    NeedsReview,
    VerifiedByAuthorizedSource,
}

public sealed record TimelineEntryDraft
{
    private TimelineEntryDraft(
        string ownerUserId,
        string title,
        DateOnly startDate,
        DateOnly? endDate)
    {
        OwnerUserId = ownerUserId;
        Title = title;
        StartDate = startDate;
        EndDate = endDate;
    }

    public string OwnerUserId { get; }
    public string Title { get; }
    public DateOnly StartDate { get; }
    public DateOnly? EndDate { get; }
    public TimelineEntryVisibility Visibility => TimelineEntryVisibility.Private;
    public TimelineEntryVerificationStatus VerificationStatus => TimelineEntryVerificationStatus.SelfDeclared;

    public static TimelineEntryDraft Create(
        string ownerUserId,
        string title,
        DateOnly startDate,
        DateOnly? endDate = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(ownerUserId);
        ArgumentException.ThrowIfNullOrWhiteSpace(title);

        if (endDate.HasValue && endDate.Value < startDate)
        {
            throw new ArgumentException("End date cannot be earlier than start date.", nameof(endDate));
        }

        return new TimelineEntryDraft(ownerUserId.Trim(), title.Trim(), startDate, endDate);
    }
}
