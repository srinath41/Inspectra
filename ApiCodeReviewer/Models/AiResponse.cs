public class AIResponse
{
    public List<string> Bugs { get; set; } = new();
    public List<string> Optimizations { get; set; } = new();
    public string Explanation { get; set; } = string.Empty;
    public int Score { get; set; }
}