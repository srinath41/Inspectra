namespace ApiCodeReviewer.Models
{
    public class SaveRunRequest
    {
        public string? ProjectId { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = "javascript";
        public AIResponse? Analysis { get; set; }
        public string? Output { get; set; }
        public string? Error { get; set; }
    }
}