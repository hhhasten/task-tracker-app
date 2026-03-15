namespace TaskTrackerApp.Api.Entities;

public class Issue
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    
    public IssueStatus Status { get; set; }
    
    public int ProjectId { get; set; }
    public Project? Project { get; set; }
}