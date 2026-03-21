using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Entities;

namespace TaskTrackerApp.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Creator> Creators { get; set; }
    public DbSet<Board> Boards { get; set; }
    public DbSet<Issue> Issues { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Board>(entity =>
        {
            entity
                .HasMany(p => p.Issues)
                .WithOne(i => i.Board)
                .HasForeignKey(i => i.BoardId)
                .OnDelete(DeleteBehavior.Cascade);
            
            entity
                .Property(p => p.Title)
                .IsRequired()
                .HasMaxLength(100);
            entity
                .Property(p => p.Description)
                .HasMaxLength(200);
        });
        
        modelBuilder.Entity<Issue>(entity =>
        {
            entity
                .Property(i => i.Title)
                .IsRequired()
                .HasMaxLength(150);
            entity
                .Property(i => i.Status)
                .HasConversion<string>();
            entity
                .Property(i => i.Description)
                .HasMaxLength(200);
        });

        modelBuilder.Entity<Creator>(entity =>
        {
            entity
                .HasMany(c => c.Boards)
                .WithOne(p => p.Creator)
                .HasForeignKey(p => p.CreatorId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}