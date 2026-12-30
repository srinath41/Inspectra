using Microsoft.AspNetCore.Mvc;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Infrastructure;
using MongoDB.Bson;
using MongoDB.Driver;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/run")]
    [Authorize]
    public class RunController : ControllerBase
    {
        private readonly MongoDbContext _db;

        public RunController(MongoDbContext db)
        {
            _db = db;
        }

        private string UserId => HttpContext.Items["UserId"]?.ToString() ?? string.Empty;

        [HttpPost("save")]
        public async Task<IActionResult> SaveRun([FromBody] SaveRunRequest request)
        {
            var normalizedProjectId = string.IsNullOrWhiteSpace(request.ProjectId) ? null : request.ProjectId;
            if (normalizedProjectId != null && !ObjectId.TryParse(normalizedProjectId, out _))
                return BadRequest(new { message = "Invalid projectId format" });

            var run = new Run
            {
                UserId = UserId,
                ProjectId = normalizedProjectId,
                Code = request.Code,
                Language = request.Language,
                Analysis = request.Analysis,
                Output = request.Output ?? string.Empty,
                Error = request.Error ?? string.Empty,
                CreatedAt = DateTime.UtcNow
            };

            await _db.Runs.InsertOneAsync(run);
            return Ok(run);
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory([FromQuery] string? projectId)
        {
            var filter = Builders<Run>.Filter.Eq(r => r.UserId, UserId);

            if (!string.IsNullOrWhiteSpace(projectId))
            {
                if (!ObjectId.TryParse(projectId, out _))
                    return BadRequest(new { message = "Invalid projectId format" });
                filter &= Builders<Run>.Filter.Eq(r => r.ProjectId, projectId);
            }

            var runs = await _db.Runs.Find(filter)
                .SortByDescending(r => r.CreatedAt)
                .Limit(100)
                .ToListAsync();

            return Ok(runs);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetRun(string id)
        {
            if (!ObjectId.TryParse(id, out _))
                return NotFound(new { message = "Run not found" });

            var run = await _db.Runs.Find(r => r.Id == id && r.UserId == UserId).FirstOrDefaultAsync();
            if (run == null) return NotFound(new { message = "Run not found" });
            return Ok(run);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRun(string id)
        {
            if (!ObjectId.TryParse(id, out _))
                return NotFound(new { message = "Run not found" });

            var result = await _db.Runs.DeleteOneAsync(r => r.Id == id && r.UserId == UserId);
            if (result.DeletedCount == 0) return NotFound(new { message = "Run not found" });
            return Ok(new { message = "Deleted" });
        }
    }
}