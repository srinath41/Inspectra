using ApiCodeReviewer.DTOs.Auth;
using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace ApiCodeReviewer.Services
{
    public class AuthService
    {
        private readonly MongoDbContext _db;
        private readonly TokenService _tokenService;
        private readonly JwtSettings _jwtSettings;
        private readonly IPasswordHasher<User> _passwordHasher;

        public AuthService(MongoDbContext db, TokenService tokenService, IOptions<JwtSettings> jwtSettings)
        {
            _db = db;
            _tokenService = tokenService;
            _jwtSettings = jwtSettings.Value;
            _passwordHasher = new PasswordHasher<User>();
        }

        private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

        public async Task<(User User, string AccessToken, string RawRefreshToken)> RegisterAsync(RegisterRequest request, string ipAddress)
        {
            var normalizedEmail = NormalizeEmail(request.Email);
            var existingUser = await _db.Users.Find(u => u.Email == normalizedEmail).FirstOrDefaultAsync();
            if (existingUser != null)
                throw new ArgumentException("Email already exists");

            var displayName = request.DisplayName.Trim();
            var user = new User
            {
                Email = normalizedEmail,
                DisplayName = displayName,
                AvatarUrl = $"https://api.dicebear.com/7.x/initials/svg?seed={Uri.EscapeDataString(displayName)}",
                Preferences = new UserPreferences()
            };

            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            await _db.Users.InsertOneAsync(user);

            var accessToken = _tokenService.GenerateAccessToken(user);
            
            var rawRefreshToken = _tokenService.GenerateRawTokenValue();
            var refreshToken = new RefreshToken
            {
                UserId = user.Id,
                TokenHash = _tokenService.HashToken(rawRefreshToken),
                ExpiresAt = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationDays),
                CreatedByIp = ipAddress
            };

            await _db.RefreshTokens.InsertOneAsync(refreshToken);

            return (user, accessToken, rawRefreshToken);
        }

        public async Task<(User User, string AccessToken, string RawRefreshToken)> LoginAsync(LoginRequest request, string ipAddress)
        {
            var normalizedEmail = NormalizeEmail(request.Email);
            var user = await _db.Users.Find(u => u.Email == normalizedEmail).FirstOrDefaultAsync();
            if (user == null)
                throw new UnauthorizedAccessException("Invalid email or password");

            var result = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
            if (result == PasswordVerificationResult.Failed)
                throw new UnauthorizedAccessException("Invalid email or password");

            // Update last login
            var update = Builders<User>.Update.Set(u => u.LastLoginAt, DateTime.UtcNow);
            await _db.Users.UpdateOneAsync(u => u.Id == user.Id, update);

            var accessToken = _tokenService.GenerateAccessToken(user);
            
            var rawRefreshToken = _tokenService.GenerateRawTokenValue();
            var refreshToken = new RefreshToken
            {
                UserId = user.Id,
                TokenHash = _tokenService.HashToken(rawRefreshToken),
                ExpiresAt = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationDays),
                CreatedByIp = ipAddress
            };

            await _db.RefreshTokens.InsertOneAsync(refreshToken);

            return (user, accessToken, rawRefreshToken);
        }

        public async Task<(User User, string AccessToken, string NewRawRefreshToken)> RefreshTokenAsync(string rawRefreshToken, string ipAddress)
        {
            var tokenHash = _tokenService.HashToken(rawRefreshToken);
            var existingToken = await _db.RefreshTokens.Find(r => r.TokenHash == tokenHash).FirstOrDefaultAsync();

            if (existingToken == null || !existingToken.IsActive)
                throw new UnauthorizedAccessException("Invalid or expired refresh token");

            var user = await _db.Users.Find(u => u.Id == existingToken.UserId).FirstOrDefaultAsync();
            if (user == null)
                throw new UnauthorizedAccessException("User not found");

            // Revoke old token
            var newRawRefreshToken = _tokenService.GenerateRawTokenValue();
            var newHash = _tokenService.HashToken(newRawRefreshToken);

            var revokeUpdate = Builders<RefreshToken>.Update
                .Set(r => r.RevokedAt, DateTime.UtcNow)
                .Set(r => r.ReplacedByToken, newHash);
            
            await _db.RefreshTokens.UpdateOneAsync(r => r.Id == existingToken.Id, revokeUpdate);

            // Create new token
            var newRefreshToken = new RefreshToken
            {
                UserId = user.Id,
                TokenHash = newHash,
                ExpiresAt = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationDays),
                CreatedByIp = ipAddress
            };

            await _db.RefreshTokens.InsertOneAsync(newRefreshToken);

            var newAccessToken = _tokenService.GenerateAccessToken(user);

            return (user, newAccessToken, newRawRefreshToken);
        }

        public async Task RevokeTokenAsync(string rawRefreshToken)
        {
            var tokenHash = _tokenService.HashToken(rawRefreshToken);
            var update = Builders<RefreshToken>.Update.Set(r => r.RevokedAt, DateTime.UtcNow);
            await _db.RefreshTokens.UpdateOneAsync(r => r.TokenHash == tokenHash, update);
        }

        public async Task<User?> GetUserByIdAsync(string userId)
        {
            if (!ObjectId.TryParse(userId, out _))
                return null;
            return await _db.Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
        }

        public async Task<User?> UpdateProfileAsync(string userId, UpdateProfileRequest request)
        {
            if (!ObjectId.TryParse(userId, out _))
                return null;

            var updateBuilder = Builders<User>.Update;
            var updates = new List<UpdateDefinition<User>>();

            if (!string.IsNullOrWhiteSpace(request.DisplayName))
                updates.Add(updateBuilder.Set(u => u.DisplayName, request.DisplayName.Trim()));

            if (request.AvatarUrl != null)
                updates.Add(updateBuilder.Set(u => u.AvatarUrl, request.AvatarUrl.Trim()));

            if (request.Preferences != null)
            {
                if (request.Preferences.DefaultLanguage != null)
                    updates.Add(updateBuilder.Set(u => u.Preferences.DefaultLanguage, request.Preferences.DefaultLanguage));
                if (request.Preferences.FontSize.HasValue)
                    updates.Add(updateBuilder.Set(u => u.Preferences.FontSize, Math.Clamp(request.Preferences.FontSize.Value, 10, 32)));
                if (request.Preferences.TabSize.HasValue)
                    updates.Add(updateBuilder.Set(u => u.Preferences.TabSize, Math.Clamp(request.Preferences.TabSize.Value, 2, 8)));
                if (request.Preferences.WordWrap.HasValue)
                    updates.Add(updateBuilder.Set(u => u.Preferences.WordWrap, request.Preferences.WordWrap.Value));
                if (request.Preferences.AiAnalysisDepth != null)
                    updates.Add(updateBuilder.Set(u => u.Preferences.AiAnalysisDepth, request.Preferences.AiAnalysisDepth));
                if (request.Preferences.Theme != null)
                    updates.Add(updateBuilder.Set(u => u.Preferences.Theme, request.Preferences.Theme));
            }

            if (updates.Count == 0)
                return await GetUserByIdAsync(userId);

            var combined = Builders<User>.Update.Combine(updates);
            return await _db.Users.FindOneAndUpdateAsync(
                u => u.Id == userId,
                combined,
                new FindOneAndUpdateOptions<User> { ReturnDocument = ReturnDocument.After }
            );
        }

        public async Task ChangePasswordAsync(string userId, ChangePasswordRequest request)
        {
            var user = await GetUserByIdAsync(userId);
            if (user == null)
                throw new KeyNotFoundException("User not found");

            var verify = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword);
            if (verify == PasswordVerificationResult.Failed)
                throw new UnauthorizedAccessException("Current password is incorrect");

            var newHash = _passwordHasher.HashPassword(user, request.NewPassword);
            var update = Builders<User>.Update.Set(u => u.PasswordHash, newHash);
            await _db.Users.UpdateOneAsync(u => u.Id == user.Id, update);

            // Revoke all active refresh tokens on password change
            var revokeAll = Builders<RefreshToken>.Update.Set(r => r.RevokedAt, DateTime.UtcNow);
            await _db.RefreshTokens.UpdateManyAsync(r => r.UserId == user.Id && r.RevokedAt == null, revokeAll);
        }
    }
}
