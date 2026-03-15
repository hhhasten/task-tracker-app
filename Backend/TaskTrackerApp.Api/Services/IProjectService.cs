using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;

namespace TaskTrackerApp.Api.Services;

public interface IProjectService
{
    Task<ProjectResponse> CreateProjectAsync(CreateProjectRequest request);
    Task<List<ProjectResponse>> GetAllProjectsAsync();
}