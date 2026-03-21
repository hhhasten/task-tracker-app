using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;

namespace TaskTrackerApp.Api.Services;

public interface IBoardService
{
    Task<BoardResponse> CreateBoardAsync(CreateBoardRequest request);
    Task<List<BoardResponse>> GetAllBoardsAsync();
}