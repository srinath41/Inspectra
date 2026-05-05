namespace ApiCodeReviewer.Models
{
    public class SaveRunRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = "javascript";
        public AIResponse Analysis { get; set; } = new();
        public string Output { get; set; } = string.Empty;
        public string Error { get; set; } = string.Empty;
    }
}