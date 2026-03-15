using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TaskTrackerApp.Api;

[ApiController]
[Route("{api/[controller]}")]
public class ProjectsController(DbContext db) : ControllerBase
{
    
}