using System.Text.Json;

namespace CareerID.Domain.Timeline;

public enum TimelineEntryType
{
    CourseProject,
    PersonalProject,
    Internship,
    WorkExperience,
    ClubActivity,
    Competition,
    Certificate,
    Achievement,
    Volunteer,
    Other,
}

public enum TimelineEntryStatus
{
    Draft,
    Active,
    Archived,
}

public sealed class TimelineEntry
{
    private TimelineEntry()
    {
    }

    public Guid Id { get; private set; }
    public string OwnerUserId { get; private set; } = string.Empty;
    public TimelineEntryType Type { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string Context { get; private set; } = string.Empty;
    public string RoleDescription { get; private set; } = string.Empty;
    public string Contribution { get; private set; } = string.Empty;
    public string Outcome { get; private set; } = string.Empty;
    public DateOnly StartDate { get; private set; }
    public DateOnly? EndDate { get; private set; }
    public int? AcademicYear { get; private set; }
    public int? Semester { get; private set; }
    public TimelineEntryStatus Status { get; private set; }
    public TimelineEntryVerificationStatus VerificationStatus { get; private set; }
    public TimelineEntryVisibility Visibility { get; private set; }
    public int RevisionNumber { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }
    public DateTime? ArchivedAtUtc { get; private set; }

    public static TimelineEntry Create(
        TimelineEntryDraft draft,
        TimelineEntryType type,
        string? description = null,
        string? context = null,
        string? roleDescription = null,
        string? contribution = null,
        string? outcome = null,
        int? academicYear = null,
        int? semester = null)
    {
        ArgumentNullException.ThrowIfNull(draft);

        var now = DateTime.UtcNow;
        return new TimelineEntry
        {
            Id = Guid.NewGuid(),
            OwnerUserId = draft.OwnerUserId,
            Type = type,
            Title = draft.Title,
            Description = Normalize(description),
            Context = Normalize(context),
            RoleDescription = Normalize(roleDescription),
            Contribution = Normalize(contribution),
            Outcome = Normalize(outcome),
            StartDate = draft.StartDate,
            EndDate = draft.EndDate,
            AcademicYear = academicYear,
            Semester = semester,
            Status = TimelineEntryStatus.Draft,
            VerificationStatus = draft.VerificationStatus,
            Visibility = draft.Visibility,
            RevisionNumber = 1,
            CreatedAtUtc = now,
            UpdatedAtUtc = now,
        };
    }

    public TimelineEntryRevision CreateRevision(string changedByUserId, string? changeNote = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(changedByUserId);

        return new TimelineEntryRevision(
            Guid.NewGuid(),
            Id,
            RevisionNumber,
            JsonSerializer.Serialize(this),
            changedByUserId,
            DateTime.UtcNow,
            changeNote);
    }

    public void Update(
        TimelineEntryDraft draft,
        TimelineEntryType type,
        string? description = null,
        string? context = null,
        string? roleDescription = null,
        string? contribution = null,
        string? outcome = null,
        int? academicYear = null,
        int? semester = null)
    {
        ArgumentNullException.ThrowIfNull(draft);
        if (!string.Equals(OwnerUserId, draft.OwnerUserId, StringComparison.Ordinal))
        {
            throw new ArgumentException("Timeline entry ownership cannot be changed.", nameof(draft));
        }

        Type = type;
        Title = draft.Title;
        Description = Normalize(description);
        Context = Normalize(context);
        RoleDescription = Normalize(roleDescription);
        Contribution = Normalize(contribution);
        Outcome = Normalize(outcome);
        StartDate = draft.StartDate;
        EndDate = draft.EndDate;
        AcademicYear = academicYear;
        Semester = semester;
        RevisionNumber++;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public void Archive()
    {
        if (Status == TimelineEntryStatus.Archived)
        {
            return;
        }

        Status = TimelineEntryStatus.Archived;
        ArchivedAtUtc = DateTime.UtcNow;
        UpdatedAtUtc = ArchivedAtUtc.Value;
        RevisionNumber++;
    }

    private static string Normalize(string? value) => value?.Trim() ?? string.Empty;
}
