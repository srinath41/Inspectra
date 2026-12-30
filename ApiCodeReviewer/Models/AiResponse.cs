using System.Text.Json.Serialization;

namespace ApiCodeReviewer.Models
{
    /// <summary>
    /// Main response from the AI analysis engine.
    /// </summary>
    public class AIResponse
    {
        public List<BugItem> Bugs { get; set; } = new();
        public List<OptimizationItem> Optimizations { get; set; } = new();
        public string Explanation { get; set; } = string.Empty;
        public int Score { get; set; }
        public string? Mode { get; set; }
        public string? Provider { get; set; }
        public string? Model { get; set; }
        public bool IsFallback { get; set; }
        public string? FallbackReason { get; set; }
    }

    /// <summary>
    /// A detected bug, vulnerability, or quality issue.
    /// </summary>
    public class BugItem
    {
        public string? Title { get; set; }
        public string Text { get; set; } = string.Empty;
        public string Severity { get; set; } = "medium";
        public string? Category { get; set; }
        public string? FileName { get; set; }
        public int? Line { get; set; }
        public int? Confidence { get; set; }
        public string? Explanation { get; set; }
        public string? Impact { get; set; }
        public string? Suggestion { get; set; }
        public string? CorrectedCode { get; set; }
    }

    /// <summary>
    /// A suggested optimization / improvement.
    /// </summary>
    public class OptimizationItem
    {
        public string? Title { get; set; }
        public string Text { get; set; } = string.Empty;
        public string Severity { get; set; } = "low";
        public string? Category { get; set; }
        public string? FileName { get; set; }
        public int? Line { get; set; }
        public int? Confidence { get; set; }
        public string? Explanation { get; set; }
        public string? Impact { get; set; }
        public string? Suggestion { get; set; }
        public string? CorrectedCode { get; set; }
    }

    /// <summary>
    /// AI debug session result — root cause analysis.
    /// </summary>
    public class AIDebugSession
    {
        public string RootCause { get; set; } = string.Empty;
        public double Confidence { get; set; }
        public string Severity { get; set; } = "high";
        public string Explanation { get; set; } = string.Empty;
        public SuggestedFix? SuggestedFix { get; set; }
        public string? ImprovedCode { get; set; }
        public string? Provider { get; set; }
        public string? Model { get; set; }
        public bool IsFallback { get; set; }
        public string? FallbackReason { get; set; }
    }

    public class SuggestedFix
    {
        public string Before { get; set; } = string.Empty;
        public string After { get; set; } = string.Empty;
    }
}
