using TaskTrackerApp.Api.Exceptions;

namespace TaskTrackerApp.Api.Middlewares;

public class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception e)
        {
            context.Response.ContentType = "application/json";
            
            switch (e)
            {
                // 404
                case NotFoundException: 
                    context.Response.StatusCode = 404;
                    await context.Response.WriteAsJsonAsync(new { error = e.Message });
                    break;
                // 409
                case ConflictException: 
                    context.Response.StatusCode = 409;
                    await context.Response.WriteAsJsonAsync(new { error = e.Message });
                    break;
                // 401
                case UnauthorizedException: 
                    context.Response.StatusCode = 401;
                    await context.Response.WriteAsJsonAsync(new { error = e.Message });
                    break;
                // 400
                case BadRequestException: 
                    context.Response.StatusCode = 400;
                    await context.Response.WriteAsJsonAsync(new { error = e.Message });
                    break;
                
                // 500
                default: 
                    context.Response.StatusCode = 500;
                    logger.LogError("Unexpected error occured while processing the request");
                    await context.Response.WriteAsJsonAsync(new { error = "Internal server problem" });
                    break;
            }
        }
    }
}