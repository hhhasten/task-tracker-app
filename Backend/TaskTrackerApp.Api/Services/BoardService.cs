using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;

namespace TaskTrackerApp.Api.Services;

public class BoardService(AppDbContext context) : IBoardService
{
    public async Task<BoardResponse> CreateBoardAsync(CreateBoardRequest request)
    {   
        var creator = await context.Creators.FindAsync(request.CreatorId);
        if (creator is null)
            throw new Exception($"User with id {request.CreatorId} does not exist");
        
        var project = new Board {
            Title = request.Title,
            CreatorId = request.CreatorId
        };
        project.Issues.Add(new Issue { Title = "Touch some grass", Status = IssueStatus.ToDo });

        context.Boards.Add(project);
        await context.SaveChangesAsync();
        return new BoardResponse(
            project.Id,
            project.Title,
            project.Description,
            creator.Username,
            project.CreatorId,
            project.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList());
    }
    public async Task<List<BoardResponse>> GetAllBoardsAsync()
        => await context.Boards
            .Select(b => new BoardResponse(
                b.Id, 
                b.Title, 
                b.Description, 
                b.Creator != null ? b.Creator.Username : "Guest", 
                b.CreatorId,
                b.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList()
            )).ToListAsync();
}