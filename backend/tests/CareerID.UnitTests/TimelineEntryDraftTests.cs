using CareerID.Domain.Timeline;

namespace CareerID.UnitTests;

public sealed class TimelineEntryDraftTests
{
    private static readonly DateOnly StartDate = new(2026, 9, 1);

    [Fact]
    public void Create_trims_owner_and_title_and_defaults_to_private_self_declared()
    {
        var entry = TimelineEntryDraft.Create(" student-1 ", "  Team project  ", StartDate);

        Assert.Equal("student-1", entry.OwnerUserId);
        Assert.Equal("Team project", entry.Title);
        Assert.Equal(TimelineEntryVisibility.Private, entry.Visibility);
        Assert.Equal(TimelineEntryVerificationStatus.SelfDeclared, entry.VerificationStatus);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_rejects_missing_owner(string ownerUserId)
    {
        Assert.Throws<ArgumentException>(() =>
            TimelineEntryDraft.Create(ownerUserId, "Project", StartDate));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_rejects_blank_title(string title)
    {
        Assert.Throws<ArgumentException>(() =>
            TimelineEntryDraft.Create("student-1", title, StartDate));
    }

    [Fact]
    public void Create_rejects_end_date_before_start_date()
    {
        var endDate = StartDate.AddDays(-1);

        var exception = Assert.Throws<ArgumentException>(() =>
            TimelineEntryDraft.Create("student-1", "Project", StartDate, endDate));

        Assert.Equal("endDate", exception.ParamName);
    }

    [Fact]
    public void Create_accepts_same_day_and_ongoing_entries()
    {
        var sameDayEntry = TimelineEntryDraft.Create("student-1", "One-day workshop", StartDate, StartDate);
        var ongoingEntry = TimelineEntryDraft.Create("student-1", "Ongoing project", StartDate);

        Assert.Equal(StartDate, sameDayEntry.EndDate);
        Assert.Null(ongoingEntry.EndDate);
    }
}
