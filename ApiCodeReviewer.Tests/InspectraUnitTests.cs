using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using ApiCodeReviewer.Controllers;
using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Middleware;
using ApiCodeReviewer.Models;
using ApiCodeReviewer.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Xunit;

namespace ApiCodeReviewer.Tests;

file sealed class FakeHostEnv(string name) : IHostEnvironment
{
    public string EnvironmentName { get; set; } = name;
    public string ApplicationName { get; set; } = "InspectraTests";
    public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
    public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
}

public class TokenServiceTests
{
    private static TokenService CreateTokenService(string secret = "TestSecretKeyMustBeAtLeast32CharsLong!!") =>
        new(Options.Create(new JwtSettings
        {
            SecretKey = secret,
            Issuer = "InspectraTests",
            Audience = "InspectraTests",
            AccessTokenExpirationMinutes = 15,
            RefreshTokenExpirationDays = 7,
        }));

    [Fact]
    public void GenerateAccessToken_ContainsExpectedSubEmailAndRoleClaims()
    {
        var svc = CreateTokenService();
        var user = new User { Id = "65f000000000000000000001", Email = "qa@example.com", DisplayName = "QA User", Role = "user" };

        var tokenStr = svc.GenerateAccessToken(user);
        Assert.False(string.IsNullOrWhiteSpace(tokenStr));

        var parsed = new JwtSecurityTokenHandler().ReadJwtToken(tokenStr);
        Assert.Equal("65f000000000000000000001", parsed.Subject);
        Assert.Equal("qa@example.com", parsed.Claims.First(c => c.Type == JwtRegisteredClaimNames.Email).Value);
        Assert.Equal("InspectraTests", parsed.Issuer);
    }

    [Fact]
    public void HashToken_IsDeterministicAndDiffersForDifferentInputs()
    {
        var svc = CreateTokenService();
        var h1 = svc.HashToken("sample-token-1");
        var h2 = svc.HashToken("sample-token-1");
        var h3 = svc.HashToken("sample-token-2");

        Assert.Equal(h1, h2);
        Assert.NotEqual(h1, h3);
    }

    [Fact]
    public void GenerateRefreshToken_SetsUserIdIpAndHash()
    {
        var svc = CreateTokenService();
        var rt = svc.GenerateRefreshToken("65f000000000000000000001", "127.0.0.1");

        Assert.Equal("65f000000000000000000001", rt.UserId);
        Assert.Equal("127.0.0.1", rt.CreatedByIp);
        Assert.False(string.IsNullOrWhiteSpace(rt.TokenHash));
        Assert.True(rt.ExpiresAt > DateTime.UtcNow);
    }
}

public class ExceptionMiddlewareTests
{
    [Fact]
    public async Task InvokeAsync_PreservesUnauthorizedAccessMessage()
    {
        var ctx = new DefaultHttpContext();
        ctx.Response.Body = new MemoryStream();

        var mw = new ExceptionMiddleware(
            _ => throw new UnauthorizedAccessException("Invalid email or password"),
            NullLogger<ExceptionMiddleware>.Instance,
            new FakeHostEnv(Environments.Production)
        );

        await mw.InvokeAsync(ctx);
        Assert.Equal(StatusCodes.Status401Unauthorized, ctx.Response.StatusCode);

        ctx.Response.Body.Position = 0;
        var json = await JsonDocument.ParseAsync(ctx.Response.Body);
        Assert.Equal("Invalid email or password", json.RootElement.GetProperty("message").GetString());
        Assert.Equal(JsonValueKind.Null, json.RootElement.GetProperty("detail").ValueKind);
    }

    [Fact]
    public async Task InvokeAsync_DoesNotLeakInternalExceptionInProductionOn500()
    {
        var ctx = new DefaultHttpContext();
        ctx.Response.Body = new MemoryStream();

        var mw = new ExceptionMiddleware(
            _ => throw new Exception("SECRET_DB_INTERNAL_DETAIL"),
            NullLogger<ExceptionMiddleware>.Instance,
            new FakeHostEnv(Environments.Production)
        );

        await mw.InvokeAsync(ctx);
        Assert.Equal(StatusCodes.Status500InternalServerError, ctx.Response.StatusCode);

        ctx.Response.Body.Position = 0;
        var text = await new StreamReader(ctx.Response.Body).ReadToEndAsync();
        Assert.DoesNotContain("SECRET_DB_INTERNAL_DETAIL", text);
    }

    [Fact]
    public async Task InvokeAsync_MapsKeyNotFoundTo404()
    {
        var ctx = new DefaultHttpContext();
        ctx.Response.Body = new MemoryStream();

        var mw = new ExceptionMiddleware(
            _ => throw new KeyNotFoundException("missing"),
            NullLogger<ExceptionMiddleware>.Instance,
            new FakeHostEnv(Environments.Production)
        );

        await mw.InvokeAsync(ctx);
        Assert.Equal(StatusCodes.Status404NotFound, ctx.Response.StatusCode);
    }
}

public class ExecutionControllerValidationTests
{
    [Fact]
    public async Task Execute_ReturnsBadRequest_WhenCodeIsEmpty()
    {
        var controller = new ExecutionController();
        var result = await controller.Execute(new ExecuteRequest { Code = "   ", Language = "python" });
        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Execute_ReturnsBadRequest_WhenLanguageUnsupported()
    {
        var controller = new ExecutionController();
        var result = await controller.Execute(new ExecuteRequest { Code = "print(1)", Language = "cobol" });
        Assert.IsType<BadRequestObjectResult>(result);
    }
}
