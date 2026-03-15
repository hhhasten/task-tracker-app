namespace TaskTrackerApp.Api.Entities;

public class Creator
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;

    public List<Project> Projects { get; set; } = [];
}