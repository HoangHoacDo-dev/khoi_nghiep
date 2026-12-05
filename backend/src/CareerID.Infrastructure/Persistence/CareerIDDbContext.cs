using CareerID.Domain.Timeline;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace CareerID.Infrastructure.Persistence;

public sealed class CareerIDDbContext(DbContextOptions<CareerIDDbContext> options)
    : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<TimelineEntry> TimelineEntries => Set<TimelineEntry>();
    public DbSet<TimelineEntryRevision> TimelineEntryRevisions => Set<TimelineEntryRevision>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<TimelineEntry>(entity =>
        {
            entity.HasKey(entry => entry.Id);
            entity.Property(entry => entry.OwnerUserId).IsRequired().HasMaxLength(450);
            entity.Property(entry => entry.Type).HasConversion<string>().HasMaxLength(40);
            entity.Property(entry => entry.Title).IsRequired();
            entity.Property(entry => entry.Description).IsRequired();
            entity.Property(entry => entry.Context).IsRequired();
            entity.Property(entry => entry.RoleDescription).IsRequired();
            entity.Property(entry => entry.Contribution).IsRequired();
            entity.Property(entry => entry.Outcome).IsRequired();
            entity.Property(entry => entry.Status).HasConversion<string>().HasMaxLength(20);
            entity.Property(entry => entry.VerificationStatus).HasConversion<string>().HasMaxLength(40);
            entity.Property(entry => entry.Visibility).HasConversion<string>().HasMaxLength(20);
            entity.Property(entry => entry.CreatedAtUtc).IsRequired();
            entity.Property(entry => entry.UpdatedAtUtc).IsRequired();
            entity.HasIndex(entry => new
            {
                entry.OwnerUserId,
                entry.AcademicYear,
                entry.Semester,
                entry.StartDate,
            });
            entity.HasOne<IdentityUser>()
                .WithMany()
                .HasForeignKey(entry => entry.OwnerUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<TimelineEntryRevision>(entity =>
        {
            entity.HasKey(revision => revision.Id);
            entity.Property(revision => revision.SnapshotJson).IsRequired();
            entity.Property(revision => revision.ChangedByUserId).IsRequired().HasMaxLength(450);
            entity.Property(revision => revision.ChangedAtUtc).IsRequired();
            entity.HasIndex(revision => new { revision.TimelineEntryId, revision.RevisionNumber })
                .IsUnique();
            entity.HasOne<TimelineEntry>()
                .WithMany()
                .HasForeignKey(revision => revision.TimelineEntryId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<IdentityUser>()
                .WithMany()
                .HasForeignKey(revision => revision.ChangedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
