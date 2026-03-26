using TaskTrackerApp.Api.Enums;

namespace TaskTrackerApp.Api.DTOs;

public record MoveIssueRequest(IssueStatus NewStatus);