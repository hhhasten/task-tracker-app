using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IAuthService
{
    Task<int> RegisterAsync(RegisterRequest request); // -> userid
    Task<AuthResponse> LoginAsync(LoginRequest request); // -> jwt token
}