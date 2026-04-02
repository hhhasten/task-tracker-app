using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;
using TaskTrackerApp.Api.Exceptions;

namespace TaskTrackerApp.Api.Services;

public partial class AuthService(AppDbContext context, ILogger<AuthService> logger) : IAuthService
{
    public async Task<int> RegisterAsync(RegisterRequest request)
    {
        if (await context.Users.AnyAsync(u => u.Email == request.Email))
        {
            throw new ConflictException("User with this email already exists");
        }
        if (await context.Users.AnyAsync(u => u.Username == request.Username))
        {
            throw new ConflictException("User with this username already exists");
        }
        var user = new User {
            Email = request.Email,
            Username = request.Username,
            CreatedAt = DateTime.UtcNow,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        context.Users.Add(user);
        await context.SaveChangesAsync();
        LogUserRegistered(user.Email, user.Username, user.Id);
        
        return user.Id;
    }
    public async Task<string> LoginAsync(LoginRequest request)
    {
        throw new NotImplementedException();
    }
    
    [LoggerMessage(
        Level = LogLevel.Debug,
        Message = "User: {email} {username}, registered with id: {id}")]
    public partial void LogUserRegistered(string email, string username, int id);
}