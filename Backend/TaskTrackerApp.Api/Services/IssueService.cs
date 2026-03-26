using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;
using TaskTrackerApp.Api.Enums;
using TaskTrackerApp.Api.Exceptions;

namespace TaskTrackerApp.Api.Services;

public partial class IssueService(AppDbContext context, ILogger<IssueService> logger) : IIssueService
{
    public async Task<IssueResponse> CreateAsync(CreateIssueRequest request)
    {
        var boardExists = await context.Boards.AnyAsync(b => b.Id == request.BoardId);
        if (!boardExists)
            throw new NotFoundException($"Board with ID {request.BoardId} does not exists");

        var issue = new Issue() {
            Title = request.Title,
            Description = request.Description ?? string.Empty,
            BoardId = request.BoardId,
            Status = IssueStatus.ToDo
        };
        
        context.Issues.Add(issue);
        await context.SaveChangesAsync();
        LogIssueCreated(issue.Id, issue.Title, issue.BoardId);
        
        return MapIssueResponse(issue);
    }
    
    public async Task<IssueResponse> GetAsync(int id)
    {
        var issue = await context.Issues.FindAsync(id);
        if (issue is null)
            throw new NotFoundException($"Issue with ID {id} does not exists");
        
        return MapIssueResponse(issue);
    }
    
    public async Task<List<IssueResponse>> GetByBoardIdAsync(int boardId)
    {
        var boardExists = await context.Boards.AnyAsync(b => b.Id == boardId);
        if (!boardExists)
            throw new NotFoundException($"Board with ID {boardId} does not exist");
        
        return await context.Issues
            .Where(i => i.BoardId == boardId)
            .Select(i => new IssueResponse(i.Id, i.Title, i.Description, i.Status.ToString()))
            .ToListAsync();
    }
    
    public async Task DeleteAsync(int id)
    {
        var issue = await context.Issues.FindAsync(id);
        if (issue is null)
            throw new NotFoundException($"Issue with ID {id} does not exist");

        context.Issues.Remove(issue);
        await context.SaveChangesAsync();
        LogIssueDeleted(issue.Id, issue.Title, issue.BoardId);
    }
    
    public Task<IssueResponse> UpdateAsync(int id, UpdateIssueRequest request)
    {
        throw new NotImplementedException();
    }
    
    public Task<IssueResponse> MoveAsync(int id, MoveIssueRequest request)
    {
        throw new NotImplementedException();
    }

    [LoggerMessage(
        Level = LogLevel.Debug,
        Message = "Issue {id} \"{title}\" was deleted successfully from board {boardId}")]
    public partial void LogIssueDeleted(int id, string title, int boardId);
    
    [LoggerMessage(
        Level = LogLevel.Debug,
        Message = "Issue {id} \"{title}\" was created in board {boardId}")]
    public partial void LogIssueCreated(int id, string title, int boardId);
    
    private static IssueResponse MapIssueResponse(Issue issue)
        => new IssueResponse(issue.Id, issue.Title, issue.Description, issue.Status.ToString());
}