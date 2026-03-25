using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IBoardService
{
    Task<BoardResponse> CreateBoardAsync(CreateBoardRequest request);
    Task<List<BoardResponse>> GetAllBoardsAsync();
    Task<BoardResponse> GetBoardAsync(int id);
    Task DeleteBoardAsync(int id);
    Task<BoardResponse> UpdateBoardAsync(UpdateBoardRequest request);
}