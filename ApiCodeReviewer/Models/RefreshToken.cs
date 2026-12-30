using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ApiCodeReviewer.Models
{
    /// <summary>
    /// Refresh token stored in MongoDB — supports rotation and revocation.
    /// </summary>
    public class RefreshToken
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty;

        /// <summary>SHA-256 hash of the raw token value.</summary>
        public string TokenHash { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }

        public DateTime? RevokedAt { get; set; }

        public string? ReplacedByToken { get; set; }

        public string CreatedByIp { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [BsonIgnore]
        public bool IsExpired => DateTime.UtcNow >= ExpiresAt;

        [BsonIgnore]
        public bool IsRevoked => RevokedAt.HasValue;

        [BsonIgnore]
        public bool IsActive => !IsRevoked && !IsExpired;
    }
}
