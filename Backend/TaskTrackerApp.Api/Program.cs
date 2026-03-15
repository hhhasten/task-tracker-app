using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.Services;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default-PostgreSQL");

builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddOpenApi();
builder.Services.AddControllers();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();