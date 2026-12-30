using System.Text;
using System.Text.Json;
using ApiCodeReviewer.Models;

namespace ApiCodeReviewer.Services
{
    public class AIService
    {
        private readonly HttpClient _httpClient;
        private readonly string _aiBaseUrl;
        private readonly ILogger<AIService> _logger;
        private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };
        private static readonly JsonSerializerOptions CamelCaseJson = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

        public AIService(HttpClient httpClient, IConfiguration configuration, ILogger<AIService> logger)
        {
            _httpClient = httpClient;
            _logger = logger;
            _aiBaseUrl = (configuration["AiService:BaseUrl"] ?? "http://localhost:8000").TrimEnd('/');
            _httpClient.Timeout = TimeSpan.FromSeconds(90);
        }

        public async Task<AIResponse> AnalyzeCode(string code, string language = "javascript", Dictionary<string, object>? context = null, string? projectId = null)
        {
            var payload = new { code, language, context, projectId };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            try
            {
                var response = await _httpClient.PostAsync($"{_aiBaseUrl}/analyze", content);
                var responseString = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                    throw new HttpRequestException($"AI service returned {(int)response.StatusCode}: {responseString}");

                var result = JsonSerializer.Deserialize<AIResponse>(responseString, JsonOptions);

                if (result == null)
                    return new AIResponse { Score = 0, Explanation = "Invalid AI response" };

                // If score missing → try to extract from explanation text
                if (result.Score == 0 && !string.IsNullOrEmpty(result.Explanation))
                {
                    var match = System.Text.RegularExpressions.Regex.Match(result.Explanation, @"(\d+)/100");
                    result.Score = match.Success ? int.Parse(match.Groups[1].Value) : 50;
                }

                return result;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AIService.AnalyzeCode failed");
                return new AIResponse
                {
                    Score = 50,
                    Explanation = $"AI service unavailable: {ex.Message}. Please ensure the Python AI service is running at {_aiBaseUrl}.",
                    Bugs = new List<BugItem>(),
                    Optimizations = new List<OptimizationItem>(),
                    Mode = "unavailable",
                    Provider = "fallback",
                    Model = "unavailable",
                    IsFallback = true,
                    FallbackReason = ex.Message
                };
            }
        }

        public async Task<AIDebugSession> DebugCode(string code, string language, string runtimeOutput, string stackTrace)
        {
            var payload = new { code, language, runtimeOutput, stackTrace };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            try
            {
                var response = await _httpClient.PostAsync($"{_aiBaseUrl}/debug", content);
                var responseString = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                    throw new HttpRequestException($"AI service returned {(int)response.StatusCode}: {responseString}");

                var result = JsonSerializer.Deserialize<AIDebugSession>(responseString, JsonOptions);

                if (result == null) throw new Exception("Null response from AI service");
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AIService.DebugCode failed");
                return new AIDebugSession
                {
                    RootCause = "AI Debug service is currently unavailable",
                    Explanation = $"Please ensure the Python AI service is running at {_aiBaseUrl}. Error: {ex.Message}",
                    Severity = "medium",
                    Confidence = 0,
                    Provider = "fallback",
                    Model = "unavailable",
                    IsFallback = true,
                    FallbackReason = ex.Message
                };
            }
        }

        public async Task<AutoFixResponse> AutoFix(string code, string language, string issue)
        {
            var payload = new { code, language, issue };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            try
            {
                var response = await _httpClient.PostAsync($"{_aiBaseUrl}/autofix", content);
                var responseString = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                    throw new HttpRequestException($"AI service returned {(int)response.StatusCode}: {responseString}");

                var result = JsonSerializer.Deserialize<AutoFixResponse>(responseString, JsonOptions);

                if (result == null) throw new Exception("Null response");
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AIService.AutoFix failed");
                return new AutoFixResponse
                {
                    Explanation = "Auto-fix unavailable: " + ex.Message,
                    Confidence = 0,
                    FullCode = code, // Return original code unchanged
                    Provider = "fallback",
                    Model = "unavailable",
                    IsFallback = true,
                    FallbackReason = ex.Message
                };
            }
        }

        public async Task<SimilarBugResponse> FindSimilarBugs(string errorMessage, string stackTrace, string code)
        {
            var payload = new { errorMessage, stackTrace, code };
            var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            try
            {
                var response = await _httpClient.PostAsync($"{_aiBaseUrl}/similar-bugs", content);
                var responseString = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                    throw new HttpRequestException($"AI service returned {(int)response.StatusCode}: {responseString}");

                var result = JsonSerializer.Deserialize<SimilarBugResponse>(responseString, JsonOptions);

                if (result == null) throw new Exception("Null response");
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AIService.FindSimilarBugs failed");
                return new SimilarBugResponse();
            }
        }

        public async Task<object> Chat(object messages, object workspaceContext)
        {
            var payload = new { messages, workspaceContext };
            var content = new StringContent(JsonSerializer.Serialize(payload, CamelCaseJson), Encoding.UTF8, "application/json");

            try
            {
                var response = await _httpClient.PostAsync($"{_aiBaseUrl}/chat", content);
                var responseString = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                    throw new HttpRequestException($"AI service returned {(int)response.StatusCode}: {responseString}");

                var result = JsonSerializer.Deserialize<object>(responseString, JsonOptions);
                return result ?? new { message = "No response", role = "assistant", provider = "fallback", model = "unavailable", isFallback = true };
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AIService.Chat failed");
                return new { message = $"Chat unavailable: {ex.Message}", role = "assistant", provider = "fallback", model = "unavailable", isFallback = true, fallbackReason = ex.Message };
            }
        }
    }
}