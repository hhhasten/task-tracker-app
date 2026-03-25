namespace TaskTrackerApp.Api.DTOs;

public record UpdateBoardRequest(int Id, string Title, string Description);