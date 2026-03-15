using Microsoft.EntityFrameworkCore;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.DTOs;
using TaskTrackerApp.Api.Entities;

namespace TaskTrackerApp.Api.Services;

public class ProjectService(AppDbContext context) : IProjectService
{
    public async Task<ProjectResponse> CreateProjectAsync(CreateProjectRequest request)
    {
        var creator = await context.Creators.FindAsync(request.CreatorId);
        if (creator is null)
            throw new Exception($"User with id {request.CreatorId} does not exist");
        
        var project = new Project {
            Title = request.Title,
            CreatorId = request.CreatorId
        };
        project.Issues.Add(new Issue { Title = "Touch some grass", Status = IssueStatus.ToDo });

        context.Projects.Add(project);
        await context.SaveChangesAsync();
        return new ProjectResponse(
            project.Id,
            project.Title,
            project.Description,
            creator.Username,
            project.CreatorId,
            project.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList());
    }
    public async Task<List<ProjectResponse>> GetAllProjectsAsync()
        => await context.Projects
            .Select(p => new ProjectResponse(
                p.Id, 
                p.Title, 
                p.Description, 
                p.Creator != null ? p.Creator.Username : "Guest", 
                p.CreatorId,
                p.Issues.Select(i => new IssueResponse(i.Id, i.Title, i.Status.ToString())).ToList()
            )).ToListAsync();
}