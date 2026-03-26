using TaskTrackerApp.Api.Enums;

namespace TaskTrackerApp.Api.DTOs;

public record UpdateIssueRequest(string Title, string Description, IssueStatus Status);