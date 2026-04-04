using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IBoardService
{
    Task<BoardResponse> CreateAsync(CreateBoardRequest request, int userId);
    Task<List<BoardResponse>> GetAllAsync(int userId);
    Task<BoardResponse> GetAsync(int id);
    Task DeleteAsync(int id);
    Task<BoardResponse> UpdateAsync(UpdateBoardRequest request);
}