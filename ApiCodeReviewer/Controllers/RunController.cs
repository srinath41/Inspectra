using Microsoft.AspNetCore.Mvc;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/run")]
    public class RunController : ControllerBase
    {
        private readonly MongoService _mongoService;

        public RunController(MongoService mongoService)
        {
            _mongoService = mongoService;
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveRun([FromBody] SaveRunRequest request)
        {
            var run = new Run
            {
                Code = request.Code,
                Language = request.Language,
                Analysis = request.Analysis,
                Output = request.Output,
                Error = request.Error,
                CreatedAt = DateTime.UtcNow
            };

            await _mongoService.SaveRunAsync(run);
            return Ok();
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory()
        {
            var runs = await _mongoService.GetRunsAsync();
            return Ok(runs);
        }
    }
}