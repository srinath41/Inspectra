using ApiCodeReviewer.DTOs.Auth;
using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _authService;
        private readonly JwtSettings _jwtSettings;
        private readonly IHostEnvironment _env;

        public AuthController(AuthService authService, IOptions<JwtSettings> jwtSettings, IHostEnvironment env)
        {
            _authService = authService;
            _jwtSettings = jwtSettings.Value;
            _env = env;
        }

        private void SetTokenCookie(string token)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Expires = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationDays),
                SameSite = SameSiteMode.Lax,
                Secure = !_env.IsDevelopment()
            };
            Response.Cookies.Append("refreshToken", token, cookieOptions);
        }

        private static UserDto MapUserDto(User user) => new(
            user.Id, user.Email, user.DisplayName, user.AvatarUrl, user.Role,
            new UserPreferencesDto(
                user.Preferences.Theme,
                user.Preferences.DefaultLanguage,
                user.Preferences.FontSize,
                user.Preferences.AiAnalysisDepth,
                user.Preferences.TabSize,
                user.Preferences.WordWrap
            ),
            user.CreatedAt
        );

        [HttpPost("register")]
        [EnableRateLimiting("auth")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var (user, accessToken, refreshToken) = await _authService.RegisterAsync(request, ipAddress);

            SetTokenCookie(refreshToken);
            return Ok(new AuthResponse(accessToken, MapUserDto(user)));
        }

        [HttpPost("login")]
        [EnableRateLimiting("auth")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var (user, accessToken, refreshToken) = await _authService.LoginAsync(request, ipAddress);

            SetTokenCookie(refreshToken);
            return Ok(new AuthResponse(accessToken, MapUserDto(user)));
        }

        [HttpPost("refresh")]
        public async Task<IActionResult> RefreshToken()
        {
            var refreshToken = Request.Cookies["refreshToken"];
            if (string.IsNullOrEmpty(refreshToken))
                return Unauthorized(new { message = "Refresh token missing" });

            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            
            try
            {
                var (user, newAccessToken, newRefreshToken) = await _authService.RefreshTokenAsync(refreshToken, ipAddress);
                SetTokenCookie(newRefreshToken);
                return Ok(new AuthResponse(newAccessToken, MapUserDto(user)));
            }
            catch (Exception ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var refreshToken = Request.Cookies["refreshToken"];
            if (!string.IsNullOrEmpty(refreshToken))
            {
                await _authService.RevokeTokenAsync(refreshToken);
            }

            Response.Cookies.Delete("refreshToken");
            return Ok(new { message = "Logged out successfully" });
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetMe()
        {
            var userId = HttpContext.Items["UserId"]?.ToString();
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _authService.GetUserByIdAsync(userId);
            if (user == null)
                return NotFound(new { message = "User not found" });

            return Ok(MapUserDto(user));
        }

        [HttpPatch("me")]
        [Authorize]
        public async Task<IActionResult> UpdateMe([FromBody] UpdateProfileRequest request)
        {
            var userId = HttpContext.Items["UserId"]?.ToString();
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "Invalid token" });

            var updated = await _authService.UpdateProfileAsync(userId, request);
            if (updated == null)
                return NotFound(new { message = "User not found" });

            return Ok(MapUserDto(updated));
        }

        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var userId = HttpContext.Items["UserId"]?.ToString();
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "Invalid token" });

            await _authService.ChangePasswordAsync(userId, request);
            Response.Cookies.Delete("refreshToken");
            return Ok(new { message = "Password updated successfully. Please sign in again." });
        }
    }
}
