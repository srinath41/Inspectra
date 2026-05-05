using Microsoft.AspNetCore.Mvc;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/code")]
    public class CodeController : ControllerBase
    {
        private readonly AIService _aiService;

        public CodeController(AIService aiService)
        {
            _aiService = aiService;
        }

        [HttpPost("analyze")]
        public async Task<IActionResult> Analyze([FromBody] CodeRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest("Code cannot be empty");
            var result = await _aiService.AnalyzeCode(request.Code);
            return Ok(result);
        }
    }
}