using TaskTrackerApp.Api.DTOs;

namespace TaskTrackerApp.Api.Services;

public interface IIssueService
{
    Task<IssueResponse> CreateIssueAsync(CreateIssueRequest request);
    Task<IssueResponse> GetIssueAsync(int id);
    Task<List<IssueResponse>> GetIssuesOfBoardAsync(int boardId);
    Task DeleteIssueAsync(int id);
}