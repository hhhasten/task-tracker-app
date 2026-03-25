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
    /// <returns>Board with specified ID</returns>
    [HttpPost]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateNewBoardAsync(CreateBoardRequest request)
        => Ok(await service.CreateBoardAsync(request));

    /// <summary>
    /// Get all Kanban Boards from database
    /// </summary>
    /// <returns>All boards data</returns>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<BoardResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllBoardsAsync()
        => Ok(await service.GetAllBoardsAsync());

    /// <summary>
    /// Get the Kanban Board from database by its ID
    /// </summary>
    /// <param name="id">ID of the board to get</param>
    /// <returns>Board data</returns>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(BoardResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetBoardAsync(int id)
        => Ok(await service.GetBoardAsync(id));

    /// <summary>
    /// Deletes the Kanban Board from database by its ID
    /// </summary>
    /// <param name="id">ID of the board to delete</param>
    /// <returns>A success message</returns>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteBoardAsync(int id)
    {
        await service.DeleteBoardAsync(id);
        return NoContent();
    }
}