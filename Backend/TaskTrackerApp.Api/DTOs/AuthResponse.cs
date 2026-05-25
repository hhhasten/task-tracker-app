namespace TaskTrackerApp.Api.DTOs;

public record AuthResponse(string Token, UserInfo User);