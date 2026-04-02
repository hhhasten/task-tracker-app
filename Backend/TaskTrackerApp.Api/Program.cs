using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Serilog;
using TaskTrackerApp.Api.Data;
using TaskTrackerApp.Api.Middlewares;
using TaskTrackerApp.Api.Services;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("Default-PostgreSQL");

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.File("logs/log-.txt", rollingInterval: RollingInterval.Day)
    .CreateLogger();

builder.Host.UseSerilog((context, services, configuration) => configuration
    .ReadFrom.Configuration(context.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext());

builder.Services.AddDbContext<AppDbContext>(options => options
    .UseNpgsql(connectionString));

builder.Services.AddCors(options => 
    options.AddPolicy("ReactPolicy", policy => 
        policy
        .WithOrigins("http://localhost:3000")
        .AllowAnyHeader()
        .AllowAnyMethod()));

builder.Services.AddScoped<IBoardService, BoardService>();
builder.Services.AddScoped<IIssueService, IssueService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddOpenApi();

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions
        .Converters.Add(new JsonStringEnumConverter()));

var app = builder.Build();

app.UseMiddleware<GlobalExceptionMiddleware>();

app.UseCors("ReactPolicy");

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseSerilogRequestLogging();

app.UseHttpsRedirection();

app.MapControllers();

app.Run();