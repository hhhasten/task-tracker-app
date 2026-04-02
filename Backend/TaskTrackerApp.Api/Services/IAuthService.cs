using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IAuthService
{
    Task<int> RegisterAsync(RegisterRequest request); // -> userid
    Task<string> LoginAsync(LoginRequest request); // -> jwt token
}