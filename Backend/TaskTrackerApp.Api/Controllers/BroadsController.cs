using Microsoft.AspNetCore.Mvc;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Services;

namespace TaskTrackerApp.Api.Controllers;


[ApiController]
[Route("api/[controller]")]
public class BoardsController(IBoardService service) : ControllerBase
{
    /// <summary>
    /// Creating new Kanban Board, also creates one example task
    /// </summary>
    /// <param name="request">Create board request DTO</param>
    /// <returns>Board with specified ID</returns>>
    [HttpPost]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status400BadRequest)]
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
    
    /// <summary>
    /// Get all Kanban Boards from database
    /// </summary>
    /// <returns>All boards data</returns>>
    [HttpGet]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllBoardsAsync() 
        => Ok(await service.GetAllBoardsAsync());
}