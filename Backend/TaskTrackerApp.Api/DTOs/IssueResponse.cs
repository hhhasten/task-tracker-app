namespace TaskTrackerApp.Api.DTOs;

public record IssueResponse(
    int Id,
    string Title,
    string Description,
    string Status,
    double Order);