namespace ApiCodeReviewer.Models
{
    public class ExecuteRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = "javascript";
    }
}