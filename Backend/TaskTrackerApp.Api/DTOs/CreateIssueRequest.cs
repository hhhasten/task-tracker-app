using TaskTrackerApp.Api.Enums;

namespace TaskTrackerApp.Api.DTOs;

public record CreateIssueRequest(string Title, string? Description, int BoardId, IssueStatus Status);