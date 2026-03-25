namespace TaskTrackerApp.Api.DTOs;

public record CreateIssueRequest(string Title, string? Description, int BoardId);