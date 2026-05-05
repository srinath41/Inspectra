using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/execute")]
    public class ExecutionController : ControllerBase
    {
        [HttpPost]
        public IActionResult Execute([FromBody] Models.ExecuteRequest request)
        {
            string tempFile = string.Empty;

            try
            {
                if (string.IsNullOrWhiteSpace(request.Code))
                    return BadRequest("Code is empty");

                tempFile = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid()}.js");
                System.IO.File.WriteAllText(tempFile, request.Code);

                var dockerPath = tempFile.Replace("\\", "/");

                var process = new Process();
                process.StartInfo.FileName = "docker";
                process.StartInfo.Arguments =
                    $"run --rm --memory=100m --cpus=0.5 -v {dockerPath}:/app/script.js node:18 node /app/script.js";

                process.StartInfo.RedirectStandardOutput = true;
                process.StartInfo.RedirectStandardError = true;
                process.StartInfo.UseShellExecute = false;

                process.Start();

                // Timeout protection
                if (!process.WaitForExit(5000))
                {
                    process.Kill();
                    return Ok(new
                    {
                        output = "",
                        error = "Execution timed out (possible infinite loop)"
                    });
                }

                var output = process.StandardOutput.ReadToEnd();
                var error = process.StandardError.ReadToEnd();

                return Ok(new
                {
                    output,
                    error
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    output = "",
                    error = ex.Message
                });
            }
            finally
            {
                if (!string.IsNullOrEmpty(tempFile) && System.IO.File.Exists(tempFile))
                {
                    System.IO.File.Delete(tempFile);
                }
            }
        }
    }
}