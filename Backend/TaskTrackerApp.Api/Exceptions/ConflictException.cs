namespace TaskTrackerApp.Api.Exceptions;

// 409
public class ConflictException(string message) : Exception(message) { }