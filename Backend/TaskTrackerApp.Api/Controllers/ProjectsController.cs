using Microsoft.AspNetCore.Mvc;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Services;

namespace TaskTrackerApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController(IProjectService service) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> CreateNewProjectAsync(CreateProjectRequest request)
    {
        try
        {
            return Ok(await service.CreateProjectAsync(request));
        }
        catch (Exception e)
        {
            return BadRequest(e.Message);
        }
    }
    
    [HttpGet]
    public async Task<IActionResult> GetAllProjectsAsync() 
        => Ok(await service.GetAllProjectsAsync());
}