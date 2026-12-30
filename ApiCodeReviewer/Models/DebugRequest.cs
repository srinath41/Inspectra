namespace ApiCodeReviewer.Models
{
    public class DebugRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = string.Empty;
        public string RuntimeOutput { get; set; } = string.Empty;
        public string StackTrace { get; set; } = string.Empty;
        public string? ProjectId { get; set; }
    }
}
