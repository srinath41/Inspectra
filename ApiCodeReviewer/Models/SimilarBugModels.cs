namespace ApiCodeReviewer.Models
{
    public class SimilarBugRequest
    {
        public string ErrorMessage { get; set; } = string.Empty;
        public string StackTrace { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class SimilarBugResponse
    {
        public List<SimilarBugMatch> Matches { get; set; } = new();
        public string RetrievalMode { get; set; } = "in-memory";
        public bool IsFallback { get; set; } = true;
        public int CorpusSize { get; set; }
    }

    public class SimilarBugMatch
    {
        public string BugId { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public double SimilarityScore { get; set; }
        public string Solution { get; set; } = string.Empty;
        public string ReferenceUrl { get; set; } = string.Empty;
    }
}
