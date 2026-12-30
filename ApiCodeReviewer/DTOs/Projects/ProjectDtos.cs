using System.ComponentModel.DataAnnotations;

namespace ApiCodeReviewer.DTOs.Projects
{
    public record CreateProjectRequest(
        [Required, MinLength(1), MaxLength(100)] string Name,
        string? Description,
        string Language = "javascript",
        bool IsPublic = false,
        List<string>? Tags = null
    );

    public record UpdateProjectRequest(
        string? Name,
        string? Description,
        string? Language,
        bool? IsPublic,
        List<string>? Tags
    );

    public record ProjectDto(
        string Id,
        string UserId,
        string Name,
        string Description,
        string Language,
        List<string> Tags,
        bool IsPublic,
        DateTime CreatedAt,
        DateTime UpdatedAt
    );

    public record SaveFileRequest(
        [Required] string Path,
        [Required] string Name,
        string Content = "",
        string Language = "javascript"
    );

    public record UpdateFileRequest(
        string? Content = null,
        string? Name = null,
        string? Path = null,
        string? Language = null
    );

    public record FileDto(
        string Id,
        string ProjectId,
        string Path,
        string Name,
        string Content,
        string Language,
        long Size,
        DateTime CreatedAt,
        DateTime UpdatedAt
    );

    public record SaveWorkspaceStateRequest(
        List<string>? OpenTabs = null,
        string? ActiveFileId = null,
        bool? IsTerminalOpen = null,
        bool? AiPanelOpen = null,
        string? AiTab = null
    );

    public record WorkspaceStateDto(
        string ProjectId,
        List<string> OpenTabs,
        string? ActiveFileId,
        bool IsTerminalOpen,
        bool AiPanelOpen,
        string AiTab,
        DateTime UpdatedAt
    );
}
