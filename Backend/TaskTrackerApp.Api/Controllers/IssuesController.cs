using Microsoft.AspNetCore.Mvc;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Services;

namespace TaskTrackerApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class IssuesController(IIssueService service) : ControllerBase
{
    // TODO implement status code 201 except of 200 in return
    /// <summary>
    /// Creates new issue
    /// </summary>
    /// <param name="request">Create issue request DTO</param>
    /// <returns>Created issue</returns>
    [HttpPost]
    [ProducesResponseType(typeof(IssueResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateIssueAsync(CreateIssueRequest request)
    {
        var createdIssue = await service.CreateIssueAsync(request);
        return CreatedAtRoute(nameof(GetIssueAsync), new { id = createdIssue.Id }, createdIssue);
    }

    /// <summary>
    /// Gets issue by specified ID
    /// </summary>
    /// <param name="id">Issue ID</param>
    /// <returns>Issue data</returns>
    [HttpGet("{id:int}", Name = nameof(GetIssueAsync))]
    [ProducesResponseType(typeof(IssueResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetIssueAsync(int id)
        => Ok(await service.GetIssueAsync(id));

    /// <summary>
    /// Gets all issues from specified board ID
    /// </summary>
    /// <param name="boardId">ID of the board</param>
    /// <returns>All issues of the board</returns>
    [HttpGet("/api/boards/{boardId:int}/issues")]
    [ProducesResponseType(typeof(IEnumerable<IssueResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetIssuesOfBoardAsync(int boardId)
        => Ok(await service.GetIssuesOfBoardAsync(boardId));

    /// <summary>
    /// Deletes Issue by ID
    /// </summary>
    /// <param name="id">Issue ID</param>
    /// <returns>No content response</returns>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteIssueAsync(int id)
    {
        await service.DeleteIssueAsync(id);
        return NoContent();
    } 
}