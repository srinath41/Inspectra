using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ApiCodeReviewer.Models
{
    public class Run
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string? ProjectId { get; set; }

        public string Code { get; set; } = string.Empty;
        public string Language { get; set; } = "javascript";

        public AIResponse? Analysis { get; set; }
        
        public string Output { get; set; } = string.Empty;
        public string Error { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}