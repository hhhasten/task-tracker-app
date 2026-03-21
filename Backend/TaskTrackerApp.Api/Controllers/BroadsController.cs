using Microsoft.AspNetCore.Mvc;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Services;

namespace TaskTrackerApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BoardsController(IBoardService service) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> CreateNewBoardAsync(CreateBoardRequest request)
    {
        try
        {
            return Ok(await service.CreateBoardAsync(request));
        }
        catch (Exception e)
        {
            return BadRequest(e.Message);
        }
    }
    
    [HttpGet]
    public async Task<IActionResult> GetAllBoardsAsync() 
        => Ok(await service.GetAllBoardsAsync());
}