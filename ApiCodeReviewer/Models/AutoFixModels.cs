using System.Text.Json.Serialization;

namespace ApiCodeReviewer.Models
{
    public class AutoFixRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = string.Empty;
        public string IssueId { get; set; } = string.Empty;
        public string Issue { get; set; } = string.Empty;
    }

    public class AutoFixResponse
    {
        public string Explanation { get; set; } = string.Empty;
        public int Confidence { get; set; }
        public AutoFixDiff Diff { get; set; } = new();

        [JsonPropertyName("full_code")]
        public string FullCode { get; set; } = string.Empty;

        public string? Provider { get; set; }
        public string? Model { get; set; }
        public bool IsFallback { get; set; }
        public string? FallbackReason { get; set; }
    }

    public class AutoFixDiff
    {
        public string Original { get; set; } = string.Empty;
        public string Replacement { get; set; } = string.Empty;
    }
}
