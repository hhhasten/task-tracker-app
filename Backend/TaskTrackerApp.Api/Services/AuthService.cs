using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public class AuthService(AppDbContext context, ILogger<AuthService> logger) : IAuthService
{
    public async Task<int> RegisterAsync(RegisterRequest request)
    {
        throw new NotImplementedException();
    }
    public async Task<string> LoginAsync(LoginRequest request)
    {
        throw new NotImplementedException();
    }
}