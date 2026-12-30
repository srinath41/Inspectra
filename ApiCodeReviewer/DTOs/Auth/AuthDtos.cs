using System.ComponentModel.DataAnnotations;

namespace ApiCodeReviewer.DTOs.Auth
{
    public record LoginRequest(
        [Required, EmailAddress] string Email,
        [Required, MinLength(8)] string Password
    );

    public record RegisterRequest(
        [Required, MinLength(2), MaxLength(60)] string DisplayName,
        [Required, EmailAddress] string Email,
        [Required, MinLength(8)] string Password
    );

    public record RefreshTokenRequest(string? Token = null);

    public record AuthResponse(
        string AccessToken,
        UserDto User
    );

    public record UserDto(
        string Id,
        string Email,
        string DisplayName,
        string AvatarUrl,
        string Role,
        UserPreferencesDto Preferences,
        DateTime CreatedAt = default
    );

    public record UserPreferencesDto(
        string Theme,
        string DefaultLanguage,
        int FontSize,
        string AiAnalysisDepth,
        int TabSize = 2,
        bool WordWrap = true
    );

    public record UpdateProfileRequest(
        string? DisplayName,
        string? AvatarUrl,
        UpdatePreferencesRequest? Preferences
    );

    public record UpdatePreferencesRequest(
        string? Theme,
        string? DefaultLanguage,
        int? FontSize,
        string? AiAnalysisDepth,
        int? TabSize = null,
        bool? WordWrap = null
    );

    public record ChangePasswordRequest(
        [Required] string CurrentPassword,
        [Required, MinLength(8)] string NewPassword
    );
}
