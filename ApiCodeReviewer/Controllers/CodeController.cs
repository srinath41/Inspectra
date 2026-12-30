using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;
using ApiCodeReviewer.Infrastructure;
using MongoDB.Bson;
using MongoDB.Driver;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/code")]
    [Authorize]
    public class CodeController : ControllerBase
    {
        private readonly AIService _aiService;
        private readonly MongoDbContext _db;

        public CodeController(AIService aiService, MongoDbContext db)
        {
            _aiService = aiService;
            _db = db;
        }

        private string UserId => HttpContext.Items["UserId"]?.ToString() ?? string.Empty;

        [HttpPost("analyze")]
        [EnableRateLimiting("ai")]
        public async Task<IActionResult> Analyze([FromBody] CodeRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest(new { message = "Code cannot be empty" });

            var normalizedProjectId = string.IsNullOrWhiteSpace(request.ProjectId) ? null : request.ProjectId;
            if (normalizedProjectId != null && !ObjectId.TryParse(normalizedProjectId, out _))
                return BadRequest(new { message = "Invalid projectId format" });

            var language = request.Language ?? "javascript";
            var result = await _aiService.AnalyzeCode(request.Code, language, request.Context, normalizedProjectId);

            // Save Analysis Record
            var record = new AnalysisRecord
            {
                UserId = UserId,
                ProjectId = normalizedProjectId,
                Language = language,
                Code = request.Code,
                Analysis = result,
                CreatedAt = DateTime.UtcNow
            };

            await _db.Analyses.InsertOneAsync(record);

            return Ok(result);
        }

        [HttpPost("debug")]
        [EnableRateLimiting("ai")]
        public async Task<IActionResult> Debug([FromBody] DebugRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest(new { message = "Code cannot be empty" });

            var result = await _aiService.DebugCode(
                request.Code,
                request.Language,
                request.RuntimeOutput,
                request.StackTrace
            );

            return Ok(result);
        }

        [HttpPost("autofix")]
        [EnableRateLimiting("ai")]
        public async Task<IActionResult> AutoFix([FromBody] AutoFixRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code) || string.IsNullOrWhiteSpace(request.Issue))
                return BadRequest(new { message = "Code and issue description are required" });

            var result = await _aiService.AutoFix(
                request.Code,
                request.Language,
                request.Issue
            );

            return Ok(result);
        }

        [HttpPost("similar-bugs")]
        public async Task<IActionResult> SimilarBugs([FromBody] SimilarBugRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.ErrorMessage))
                return BadRequest(new { message = "Error message is required" });

            var result = await _aiService.FindSimilarBugs(
                request.ErrorMessage,
                request.StackTrace,
                request.Code
            );

            return Ok(result);
        }

        [HttpGet("analyses")]
        public async Task<IActionResult> GetAnalyses([FromQuery] string? projectId)
        {
            var filter = Builders<AnalysisRecord>.Filter.Eq(a => a.UserId, UserId);

            if (!string.IsNullOrWhiteSpace(projectId))
            {
                if (!ObjectId.TryParse(projectId, out _))
                    return BadRequest(new { message = "Invalid projectId format" });
                filter &= Builders<AnalysisRecord>.Filter.Eq(a => a.ProjectId, projectId);
            }

            var analyses = await _db.Analyses.Find(filter)
                .SortByDescending(a => a.CreatedAt)
                .Limit(50)
                .ToListAsync();

            return Ok(analyses);
        }

        [HttpPost("chat")]
        [EnableRateLimiting("ai")]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            var result = await _aiService.Chat(request.Messages, request.WorkspaceContext);
            return Ok(result);
        }
    }

    // ─── Request DTOs (inline for convenience) ───────────────────────────────────
    public class ChatMessage
    {
        public string Role { get; set; } = "user";
        public string Content { get; set; } = string.Empty;
    }

    public class ChatRequest
    {
        public List<ChatMessage> Messages { get; set; } = new();
        public Dictionary<string, object> WorkspaceContext { get; set; } = new();
    }
}