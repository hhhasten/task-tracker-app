namespace TaskTrackerApp.Api.DTOs;

public record BoardResponse(
    int Id, 
    string Title, string Description, 
    string CreatorUsername, int CreatorId,
    List<IssueResponse> Issues);