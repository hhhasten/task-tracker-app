using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IIssueService
{
    Task<IssueResponse> CreateAsync(CreateIssueRequest request);
    Task<IssueResponse> GetAsync(int id);
    Task<List<IssueResponse>> GetByBoardIdAsync(int boardId);
    Task DeleteAsync(int id);
}