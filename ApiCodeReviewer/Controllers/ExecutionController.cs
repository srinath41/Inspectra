using ApiCodeReviewer.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using System.Diagnostics;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/execute")]
    [Authorize]
    public class ExecutionController : ControllerBase
    {
        /// <summary>
        /// Language runtimes: image, file extension, command, optional non-root user, and whether /tmp needs exec.
        /// Images that are NOT pre-pulled on the host will be pulled on first run.
        /// </summary>
        private static readonly Dictionary<string, (string image, string ext, string cmd, string? user, bool tmpExec)> RUNTIMES = new()
        {
            ["javascript"] = ("node:18-alpine",                           "js",   "node /app/script.js",                                                                       "65534:65534", false),
            ["typescript"] = ("node:18-alpine",                           "ts",   "npx --no-install ts-node /app/script.ts",                                                   "65534:65534", false),
            ["python"]     = ("python:3.11-alpine",                       "py",   "python -B /app/script.py",                                                                  "65534:65534", false),
            ["csharp"]     = ("mcr.microsoft.com/dotnet/sdk:10.0-alpine", "cs",   "sh -c 'cp /app/script.cs /tmp/script.cs && dotnet run /tmp/script.cs'",                     null,          true),
            ["java"]       = ("eclipse-temurin:17-jdk-alpine",            "java", "java -Xmx64m /app/script.java",                                                                     "65534:65534", false),
            ["go"]         = ("golang:1.21-alpine",                       "go",   "sh -c 'GOPATH=/tmp/go GOCACHE=/tmp/gocache go run /app/script.go'",                       "65534:65534", true),
            ["rust"]       = ("rust:slim",                                "rs",   "sh -c 'rustc /app/script.rs -o /tmp/prog && /tmp/prog'",                                    "65534:65534", true),
        };

        // Track images verified present locally in this server session
        private static readonly HashSet<string> _pulledImages = new();
        private static readonly SemaphoreSlim _pullLock = new(1, 1);

        [HttpPost]
        [EnableRateLimiting("execute")]
        public async Task<IActionResult> Execute([FromBody] Models.ExecuteRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest(new { error = "Code is empty" });

            var lang = (request.Language ?? "javascript").ToLowerInvariant();

            if (!RUNTIMES.TryGetValue(lang, out var runtime))
                return BadRequest(new { error = $"Unsupported language: {lang}" });

            var (image, ext, cmd, user, tmpExec) = runtime;
            var sw = Stopwatch.StartNew();

            var (imageReady, imageError) = await EnsureImageAvailableAsync(image);
            if (!imageReady)
            {
                return Ok(new
                {
                    output = "",
                    error = imageError,
                    exitCode = -1,
                    language = lang,
                    duration = sw.ElapsedMilliseconds
                });
            }

            var tempFile = string.Empty;
            var containerName = $"inspectra_run_{Guid.NewGuid():N}";
            try
            {
                tempFile = Path.Combine(Path.GetTempPath(), $"inspectra_{Guid.NewGuid()}.{ext}");
                var mountedFile = $"script.{ext}";
                await System.IO.File.WriteAllTextAsync(tempFile, request.Code);

                // Use forward slashes — required by Docker on Windows
                var hostPath = tempFile.Replace('\\', '/');
                var userArg = string.IsNullOrEmpty(user) ? string.Empty : $"--user {user} ";
                var tmpFlags = tmpExec ? "rw,nosuid,size=128m" : "rw,noexec,nosuid,size=32m";

                using var process = new Process();
                process.StartInfo = new ProcessStartInfo
                {
                    FileName  = "docker",
                    Arguments = $"run --rm --name {containerName} " +
                                $"--memory=128m --cpus=0.5 --pids-limit=64 " +
                                $"--network=none --read-only --tmpfs /tmp:{tmpFlags} " +
                                $"--cap-drop=ALL --security-opt=no-new-privileges " +
                                $"{userArg}" +
                                $"-e HOME=/tmp " +
                                $"-v \"{hostPath}\":/app/{mountedFile}:ro " +
                                $"{image} {cmd}",
                    RedirectStandardOutput = true,
                    RedirectStandardError  = true,
                    UseShellExecute        = false,
                    CreateNoWindow         = true,
                };

                process.Start();

                // Read stdout & stderr concurrently — avoids buffer deadlock
                var outputTask = process.StandardOutput.ReadToEndAsync();
                var errorTask  = process.StandardError.ReadToEndAsync();

                // 30s timeout for actual execution (image already cached)
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(30));
                try
                {
                    await process.WaitForExitAsync(cts.Token);
                }
                catch (OperationCanceledException)
                {
                    try { process.Kill(entireProcessTree: true); } catch { }
                    // Ensure orphaned container is forcefully removed on timeout
                    try { _ = await RunDockerCommandAsync($"rm -f {containerName}", TimeSpan.FromSeconds(5)); } catch { }
                    return Ok(new
                    {
                        output = "",
                        error = "Execution timed out (30s limit). Check for infinite loops.",
                        exitCode = -1,
                        language = lang,
                        duration = sw.ElapsedMilliseconds
                    });
                }

                var output = await outputTask;
                var error  = await errorTask;

                return Ok(new
                {
                    output,
                    error,
                    exitCode = process.ExitCode,
                    language = lang,
                    duration = sw.ElapsedMilliseconds
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    output = "",
                    error = $"Execution error: {ex.Message}",
                    exitCode = -1,
                    language = lang,
                    duration = sw.ElapsedMilliseconds
                });
            }
            finally
            {
                if (!string.IsNullOrEmpty(tempFile) && System.IO.File.Exists(tempFile))
                {
                    try { System.IO.File.Delete(tempFile); } catch { }
                }
            }
        }

        /// <summary>
        /// Verifies the Docker image exists locally, pulling it only if missing.
        /// Never caches failed pulls so transient failures recover on retry.
        /// </summary>
        private static async Task<(bool Ready, string Error)> EnsureImageAvailableAsync(string image)
        {
            if (_pulledImages.Contains(image))
                return (true, string.Empty);

            await _pullLock.WaitAsync();
            try
            {
                if (_pulledImages.Contains(image))
                    return (true, string.Empty);

                var (inspectExit, _, inspectErr) = await RunDockerCommandAsync($"image inspect {image}", TimeSpan.FromSeconds(15));
                if (inspectExit == 0)
                {
                    _pulledImages.Add(image);
                    return (true, string.Empty);
                }

                var (pullExit, _, pullErr) = await RunDockerCommandAsync($"pull {image}", TimeSpan.FromMinutes(3));
                if (pullExit == 0)
                {
                    _pulledImages.Add(image);
                    return (true, string.Empty);
                }

                var details = string.IsNullOrWhiteSpace(pullErr) ? inspectErr : pullErr;
                return (false, $"Docker runtime '{image}' is unavailable. Ensure Docker Desktop is running. {details}".Trim());
            }
            catch (Exception ex)
            {
                return (false, $"Docker is unavailable: {ex.Message}. Ensure Docker Desktop is installed and running.");
            }
            finally
            {
                _pullLock.Release();
            }
        }

        private static async Task<(int ExitCode, string StdOut, string StdErr)> RunDockerCommandAsync(string args, TimeSpan timeout)
        {
            using var proc = new Process();
            proc.StartInfo = new ProcessStartInfo
            {
                FileName = "docker",
                Arguments = args,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            proc.Start();
            var outTask = proc.StandardOutput.ReadToEndAsync();
            var errTask = proc.StandardError.ReadToEndAsync();

            using var cts = new CancellationTokenSource(timeout);
            try
            {
                await proc.WaitForExitAsync(cts.Token);
                return (proc.ExitCode, await outTask, await errTask);
            }
            catch (OperationCanceledException)
            {
                try { proc.Kill(entireProcessTree: true); } catch { }
                return (-1, string.Empty, $"Docker command timed out after {timeout.TotalSeconds:0}s.");
            }
        }
    }
}