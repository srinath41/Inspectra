using ApiCodeReviewer.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace ApiCodeReviewer.Infrastructure
{
    public class MongoDbContext
    {
        private readonly IMongoDatabase _database;

        public MongoDbContext(IOptions<MongoDbSettings> settings)
        {
            var client = new MongoClient(settings.Value.ConnectionString);
            _database = client.GetDatabase(settings.Value.DatabaseName);
        }

        public IMongoCollection<User> Users => _database.GetCollection<User>("Users");
        public IMongoCollection<RefreshToken> RefreshTokens => _database.GetCollection<RefreshToken>("RefreshTokens");
        public IMongoCollection<Project> Projects => _database.GetCollection<Project>("Projects");
        public IMongoCollection<WorkspaceFile> WorkspaceFiles => _database.GetCollection<WorkspaceFile>("WorkspaceFiles");
        public IMongoCollection<WorkspaceState> WorkspaceStates => _database.GetCollection<WorkspaceState>("WorkspaceStates");
        public IMongoCollection<Run> Runs => _database.GetCollection<Run>("Runs");
        public IMongoCollection<AnalysisRecord> Analyses => _database.GetCollection<AnalysisRecord>("Analyses");
        
        // Ensure indexes
        public async Task ConfigureIndexesAsync()
        {
            var userEmailIndex = new CreateIndexModel<User>(
                Builders<User>.IndexKeys.Ascending(u => u.Email),
                new CreateIndexOptions { Unique = true }
            );
            await Users.Indexes.CreateOneAsync(userEmailIndex);

            var refreshTokenIndex = new CreateIndexModel<RefreshToken>(
                Builders<RefreshToken>.IndexKeys.Ascending(r => r.UserId)
            );
            await RefreshTokens.Indexes.CreateOneAsync(refreshTokenIndex);
            
            var projectUserIndex = new CreateIndexModel<Project>(
                Builders<Project>.IndexKeys.Ascending(p => p.UserId)
            );
            await Projects.Indexes.CreateOneAsync(projectUserIndex);

            var fileProjectIndex = new CreateIndexModel<WorkspaceFile>(
                Builders<WorkspaceFile>.IndexKeys.Ascending(f => f.ProjectId)
            );
            await WorkspaceFiles.Indexes.CreateOneAsync(fileProjectIndex);

            var workspaceStateIndex = new CreateIndexModel<WorkspaceState>(
                Builders<WorkspaceState>.IndexKeys
                    .Ascending(w => w.ProjectId)
                    .Ascending(w => w.UserId),
                new CreateIndexOptions { Unique = true }
            );
            await WorkspaceStates.Indexes.CreateOneAsync(workspaceStateIndex);
        }
    }
}
