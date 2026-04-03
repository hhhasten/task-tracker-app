using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IBoardService
{
    Task<BoardResponse> CreateAsync(CreateBoardRequest request, int id);
    Task<List<BoardResponse>> GetAllAsync();
    Task<BoardResponse> GetAsync(int id);
    Task DeleteAsync(int id);
    Task<BoardResponse> UpdateAsync(UpdateBoardRequest request);
}