using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ApiCodeReviewer.Models
{
    /// <summary>
    /// Represents a registered user in the system.
    /// </summary>
    public class User
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public string DisplayName { get; set; } = string.Empty;

        public string AvatarUrl { get; set; } = string.Empty;

        public string Role { get; set; } = "user"; // "user" | "admin"

        public UserPreferences Preferences { get; set; } = new();

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime LastLoginAt { get; set; } = DateTime.UtcNow;
    }

    public class UserPreferences
    {
        public string Theme { get; set; } = "dark";

        public string DefaultLanguage { get; set; } = "javascript";

        public int FontSize { get; set; } = 14;

        public int TabSize { get; set; } = 2;

        public bool WordWrap { get; set; } = true;

        public string AiAnalysisDepth { get; set; } = "fast"; // "fast" | "deep"
    }
}
