namespace ApiCodeReviewer.Models
{
    public class CodeRequest
    {
        public string Code { get; set; } = string.Empty;
        public string? Language { get; set; }
        public string? ProjectId { get; set; }
        public Dictionary<string, object>? Context { get; set; }
    }
}