using ApiCodeReviewer.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace ApiCodeReviewer.Services
{
    public class MongoService
    {
        private readonly IMongoCollection<Run> _runsCollection;

        public MongoService(IOptions<MongoDbSettings> settings)
        {
            if (string.IsNullOrEmpty(settings.Value.ConnectionString))
                throw new Exception("MongoDB connection string missing");
            var mongoClient = new MongoClient(settings.Value.ConnectionString);
            var database = mongoClient.GetDatabase(settings.Value.DatabaseName);

            _runsCollection = database.GetCollection<Run>(settings.Value.RunsCollectionName);
        }

        public async Task SaveRunAsync(Run run)
        {
            await _runsCollection.InsertOneAsync(run);
        }

        public async Task<List<Run>> GetRunsAsync()
        {
            return await _runsCollection
                .Find(_ => true)
                .SortByDescending(r => r.CreatedAt)
                .Limit(20)
                .ToListAsync();
        }
    }
}