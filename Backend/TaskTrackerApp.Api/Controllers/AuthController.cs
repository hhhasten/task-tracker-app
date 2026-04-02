using Microsoft.AspNetCore.Mvc;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Services;

namespace TaskTrackerApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService service) : ControllerBase
{
    /// <summary>
    /// User registration
    /// </summary>
    /// <param name="request">Register request</param>
    /// <returns>ID of the created user</returns>
    [HttpPost]
    [ProducesResponseType(typeof(RegisterRequest), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(RegisterRequest), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RegisterAsync(RegisterRequest request)
    {
        var createdUser = await service.RegisterAsync(request);
        return StatusCode(201, new { id = createdUser});
    }
}