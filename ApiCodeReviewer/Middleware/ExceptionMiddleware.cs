using System.Text.Json;

namespace ApiCodeReviewer.Middleware
{
    /// <summary>
    /// Global exception middleware — catches all unhandled exceptions and
    /// returns a consistent JSON error response.
    /// Prevents stack traces leaking to the client in production.
    /// </summary>
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;
        private readonly IHostEnvironment _env;

        public ExceptionMiddleware(
            RequestDelegate next,
            ILogger<ExceptionMiddleware> logger,
            IHostEnvironment env)
        {
            _next   = next;
            _logger = logger;
            _env    = env;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
                await HandleExceptionAsync(context, ex);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception ex)
        {
            context.Response.ContentType = "application/json";

            var (statusCode, message) = ex switch
            {
                UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, string.IsNullOrWhiteSpace(ex.Message) ? "Unauthorized" : ex.Message),
                KeyNotFoundException        => (StatusCodes.Status404NotFound,       "Resource not found"),
                ArgumentException           => (StatusCodes.Status400BadRequest,      ex.Message),
                InvalidOperationException   => (StatusCodes.Status400BadRequest,      ex.Message),
                _                           => (StatusCodes.Status500InternalServerError, "An unexpected error occurred")
            };

            context.Response.StatusCode = statusCode;

            var response = new
            {
                status  = statusCode,
                message,
                detail  = _env.IsDevelopment() ? ex.ToString() : null,
                traceId = context.TraceIdentifier,
            };

            await context.Response.WriteAsync(
                JsonSerializer.Serialize(response, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase })
            );
        }
    }

    public static class ExceptionMiddlewareExtensions
    {
        public static IApplicationBuilder UseExceptionMiddleware(this IApplicationBuilder app)
            => app.UseMiddleware<ExceptionMiddleware>();
    }
}
