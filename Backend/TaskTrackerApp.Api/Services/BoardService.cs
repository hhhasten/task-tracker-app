using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Exceptions;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;
using TaskTrackerApp.Api.Enums;

namespace TaskTrackerApp.Api.Services;

public partial class BoardService(AppDbContext context, ILogger<BoardService> logger) : IBoardService
{
    public async Task<BoardResponse> CreateBoardAsync(CreateBoardRequest request)
    {   
        var creator = await context.Creators.FindAsync(request.CreatorId);
        if (creator is null)
            throw new NotFoundException($"User with id {request.CreatorId} does not exist");
        
        var board = new Board {
            Title = request.Title,
            CreatorId = request.CreatorId
        };
        board.Issues.Add(new Issue { Title = "Touch some grass", Status = IssueStatus.ToDo });

        context.Boards.Add(board);
        await context.SaveChangesAsync();
        LogBoardCreated(board.Id, board.Title, board.CreatorId);
        
        return new BoardResponse(
            board.Id,
            board.Title,
            board.Description,
            creator.Username,
            board.CreatorId,
            board.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList());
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
    
    public async Task<BoardResponse> GetBoardAsync(int id)
    {
        var board = await context.Boards
            .Include(b => b.Creator)
            .Include(b => b.Issues)
            .FirstOrDefaultAsync(b => b.Id == id);
        
        if (board is null)
            throw new NotFoundException($"Board with id {id} does not exist");

        return new BoardResponse(
            board.Id,
            board.Title,
            board.Description,
            board.Creator != null ? board.Creator.Username : "Guest",
            board.CreatorId,
            board.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList());
    }
    
    public async Task DeleteBoardAsync(int id)
    {
        var board = await context.Boards.FindAsync(id);
        if (board is null)
            throw new NotFoundException($"Board with id {id} does not exist");

        context.Boards.Remove(board);
        await context.SaveChangesAsync();
        LogBoardDeleted(board.Id, board.Title, board.CreatorId);
    }


    [LoggerMessage(
        Level = LogLevel.Debug,
        Message = "Board {boardId} \"{boardTitle}\" was created by user {creatorId}")]
    public partial void LogBoardCreated(int boardId, string boardTitle, int creatorId);
    
    [LoggerMessage(
        Level = LogLevel.Debug,
        Message = "Board {boardId} \"{boardTitle}\" was deleted by user {creatorId}")]
    public partial void LogBoardDeleted(int boardId, string boardTitle, int creatorId);
}