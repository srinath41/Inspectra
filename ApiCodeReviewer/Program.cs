using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Add services BEFORE build
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ✅ Register HttpClient for AIService
builder.Services.AddHttpClient<AIService>();

// ✅ Enable CORS (for React later)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy => policy.AllowAnyOrigin()
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});

builder.Services.Configure<MongoDbSettings>(
    builder.Configuration.GetSection("MongoDbSettings"));

builder.Services.AddSingleton<MongoService>();

var app = builder.Build();

// 🔹 Middleware pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ✅ Enable CORS
app.UseCors("AllowAll");

app.UseHttpsRedirection();

// ✅ Map controllers
app.MapControllers();

app.Run();