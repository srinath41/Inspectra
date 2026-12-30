using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Middleware;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Add services BEFORE build
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register HttpClient for AIService
builder.Services.AddHttpClient<AIService>();

// Enable CORS — allow both Vite (:5173) and CRA (:3000) dev servers
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "http://localhost:5173",
                "http://localhost:5174"
              )
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials(); // needed for httpOnly cookies
    });
});

// Configuration Bindings
builder.Services.Configure<MongoDbSettings>(builder.Configuration.GetSection("MongoDbSettings"));
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));

// Rate limiting — protects auth, AI, and Docker execution endpoints
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.ContentType = "application/json";
        await context.HttpContext.Response.WriteAsJsonAsync(new
        {
            message = "Too many requests. Please slow down and try again shortly."
        }, cancellationToken: token);
    };

    // Unauthenticated auth endpoints: per-IP fixed window (15 req / min)
    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 15,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));

    // Authenticated AI endpoints: per-user (or IP fallback) fixed window (30 req / min)
    options.AddPolicy("ai", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Items["UserId"]?.ToString()
                          ?? httpContext.Connection.RemoteIpAddress?.ToString()
                          ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));

    // Authenticated Docker execution endpoint: per-user (or IP fallback) fixed window (20 req / min)
    options.AddPolicy("execute", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Items["UserId"]?.ToString()
                          ?? httpContext.Connection.RemoteIpAddress?.ToString()
                          ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));
});

// Application Services
builder.Services.AddSingleton<MongoDbContext>(); // Singleton for Mongo client
builder.Services.AddScoped<TokenService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<MongoService>(); // Backwards compat

var app = builder.Build();

// Configure Indexes gracefully (do not crash process before HTTP server starts if MongoDB is unreachable)
using (var scope = app.Services.CreateScope())
{
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<MongoDbContext>();
        await dbContext.ConfigureIndexesAsync();
        logger.LogInformation("MongoDB indexes configured successfully.");
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Could not configure MongoDB indexes on startup. Ensure MongoDB is running and reachable.");
    }
}

// Pre-pull commonly used Docker images in the background (prevents first-run timeout)
_ = Task.Run(async () =>
{
    var images = new[] { "node:18-alpine", "python:3.11-alpine" };
    foreach (var img in images)
    {
        try
        {
            var p = new System.Diagnostics.Process();
            p.StartInfo = new System.Diagnostics.ProcessStartInfo
            {
                FileName = "docker",
                Arguments = $"pull {img}",
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };
            p.Start();
            await p.WaitForExitAsync();
            Console.WriteLine($"[DockerWarmup] Pulled {img}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[DockerWarmup] Could not pull {img}: {ex.Message}");
        }
    }
});

// Middleware pipeline order is critical
app.UseExceptionMiddleware();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");

// NOTE: Removed UseHttpsRedirection() for local development.
// Re-enable in production where HTTPS is configured.
// app.UseHttpsRedirection();

app.UseJwtMiddleware();
app.UseRateLimiter();

app.MapGet("/health", () => Results.Ok(new
{
    status = "ok",
    service = "Inspectra API",
    environment = app.Environment.EnvironmentName,
    timestamp = DateTime.UtcNow
}));

app.MapControllers();

app.Run();
