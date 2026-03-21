namespace TaskTrackerApp.Api.DTOs;

public record CreateBoardRequest(string Title, int CreatorId);