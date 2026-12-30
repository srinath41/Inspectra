using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace ApiCodeReviewer.Models
{
    /// <summary>Project owned by a user — can contain multiple files.</summary>
    public class Project
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string Language { get; set; } = "javascript";

        public List<string> Tags { get; set; } = new();

        public bool IsPublic { get; set; } = false;

        public List<string> CollaboratorIds { get; set; } = new();

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    /// <summary>File within a project — stores content and language.</summary>
    public class WorkspaceFile
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string ProjectId { get; set; } = string.Empty;

        /// <summary>Relative path, e.g. "src/utils/helpers.js"</summary>
        public string Path { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Content { get; set; } = string.Empty;

        public string Language { get; set; } = "javascript";

        public long Size { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    /// <summary>Persisted editor workspace UI state per user and project.</summary>
    public class WorkspaceState
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string ProjectId { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty;

        public List<string> OpenTabs { get; set; } = new();

        public string? ActiveFileId { get; set; }

        public bool IsTerminalOpen { get; set; } = true;

        public bool AiPanelOpen { get; set; } = false;

        public string AiTab { get; set; } = "analysis";

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
