namespace TaskTrackerApp.Api.Exceptions;

// 409
public class BadRequestException(string message) : Exception(message) { }