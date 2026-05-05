using System.Text;
using System.Text.Json;
using ApiCodeReviewer.Models;
namespace ApiCodeReviewer.Services
{
    public class AIService
    {
        private readonly HttpClient _httpClient;

        public AIService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<AIResponse> AnalyzeCode(string code)
        {
            var payload = new
            {
                code = code
            };

            var content = new StringContent(
                JsonSerializer.Serialize(payload),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync("http://localhost:8000/analyze", content);

            var responseString = await response.Content.ReadAsStringAsync();

            // 🔥 Debug (keep for now)
            Console.WriteLine("RAW RESPONSE:");
            Console.WriteLine(responseString);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            try
            {
                var result = JsonSerializer.Deserialize<AIResponse>(responseString, options);

                if (result == null)
                {
                    return new AIResponse
                    {
                        Score = 0,
                        Explanation = "Invalid AI response"
                    };
                }

                // 🔥 If score missing → extract from explanation
                if (result.Score == 0 && !string.IsNullOrEmpty(result.Explanation))
                {
                    var match = System.Text.RegularExpressions.Regex.Match(
                        result.Explanation,
                        @"(\d+)/100"
                    );

                    if (match.Success)
                    {
                        result.Score = int.Parse(match.Groups[1].Value);
                    }
                    else
                    {
                        result.Score = 50; // fallback
                    }
                }

                return result;
            }
            catch
            {
                return new AIResponse
                {
                    Score = 0,
                    Explanation = "Failed to parse AI response"
                };
            }
        }
    }
}