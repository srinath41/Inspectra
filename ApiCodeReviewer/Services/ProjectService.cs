using ApiCodeReviewer.DTOs.Projects;
using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Models;
using MongoDB.Bson;
using MongoDB.Driver;

namespace ApiCodeReviewer.Services
{
    public class ProjectService
    {
        private readonly MongoDbContext _db;

        public ProjectService(MongoDbContext db)
        {
            _db = db;
        }

        private static bool IsValidObjectId(string? id) => ObjectId.TryParse(id, out _);

        public async Task<ProjectDto> CreateProjectAsync(string userId, CreateProjectRequest request)
        {
            var project = new Project
            {
                UserId = userId,
                Name = request.Name.Trim(),
                Description = request.Description?.Trim() ?? "",
                Language = request.Language,
                IsPublic = request.IsPublic,
                Tags = request.Tags ?? new List<string>()
            };

            await _db.Projects.InsertOneAsync(project);
            return MapToDto(project);
        }

        public async Task<List<ProjectDto>> GetUserProjectsAsync(string userId)
        {
            var projects = await _db.Projects.Find(p => p.UserId == userId).SortByDescending(p => p.UpdatedAt).ToListAsync();
            return projects.Select(MapToDto).ToList();
        }

        public async Task<ProjectDto?> GetProjectAsync(string projectId, string userId)
        {
            if (!IsValidObjectId(projectId)) return null;
            var project = await _db.Projects.Find(p => p.Id == projectId && (p.UserId == userId || p.IsPublic || p.CollaboratorIds.Contains(userId))).FirstOrDefaultAsync();
            return project != null ? MapToDto(project) : null;
        }

        public async Task<ProjectDto?> UpdateProjectAsync(string projectId, string userId, UpdateProjectRequest request)
        {
            if (!IsValidObjectId(projectId)) return null;
            var updateBuilder = Builders<Project>.Update.Set(p => p.UpdatedAt, DateTime.UtcNow);

            if (request.Name != null) updateBuilder = updateBuilder.Set(p => p.Name, request.Name.Trim());
            if (request.Description != null) updateBuilder = updateBuilder.Set(p => p.Description, request.Description.Trim());
            if (request.Language != null) updateBuilder = updateBuilder.Set(p => p.Language, request.Language);
            if (request.IsPublic.HasValue) updateBuilder = updateBuilder.Set(p => p.IsPublic, request.IsPublic.Value);
            if (request.Tags != null) updateBuilder = updateBuilder.Set(p => p.Tags, request.Tags);

            var result = await _db.Projects.FindOneAndUpdateAsync(
                p => p.Id == projectId && p.UserId == userId,
                updateBuilder,
                new FindOneAndUpdateOptions<Project> { ReturnDocument = ReturnDocument.After }
            );

            return result != null ? MapToDto(result) : null;
        }

        public async Task<bool> DeleteProjectAsync(string projectId, string userId)
        {
            if (!IsValidObjectId(projectId)) return false;
            var result = await _db.Projects.DeleteOneAsync(p => p.Id == projectId && p.UserId == userId);
            if (result.DeletedCount > 0)
            {
                await _db.WorkspaceFiles.DeleteManyAsync(f => f.ProjectId == projectId);
                await _db.WorkspaceStates.DeleteManyAsync(w => w.ProjectId == projectId);
                return true;
            }
            return false;
        }

        // --- Files ---

        public async Task<List<FileDto>?> GetProjectFilesAsync(string projectId, string userId)
        {
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return null;

            var files = await _db.WorkspaceFiles.Find(f => f.ProjectId == projectId).ToListAsync();
            return files.Select(MapToFileDto).ToList();
        }

        public async Task<FileDto?> SaveFileAsync(string projectId, string userId, SaveFileRequest request)
        {
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return null;

            var existingFile = await _db.WorkspaceFiles.Find(f => f.ProjectId == projectId && f.Path == request.Path).FirstOrDefaultAsync();

            if (existingFile != null)
            {
                var update = Builders<WorkspaceFile>.Update
                    .Set(f => f.Content, request.Content)
                    .Set(f => f.Size, request.Content.Length)
                    .Set(f => f.Language, request.Language)
                    .Set(f => f.UpdatedAt, DateTime.UtcNow);

                var updated = await _db.WorkspaceFiles.FindOneAndUpdateAsync(
                    f => f.Id == existingFile.Id,
                    update,
                    new FindOneAndUpdateOptions<WorkspaceFile> { ReturnDocument = ReturnDocument.After }
                );
                return MapToFileDto(updated);
            }
            else
            {
                var newFile = new WorkspaceFile
                {
                    ProjectId = projectId,
                    Path = request.Path,
                    Name = request.Name,
                    Content = request.Content,
                    Language = request.Language,
                    Size = request.Content.Length
                };
                await _db.WorkspaceFiles.InsertOneAsync(newFile);
                return MapToFileDto(newFile);
            }
        }

        public async Task<FileDto?> UpdateFileAsync(string projectId, string fileId, string userId, UpdateFileRequest request)
        {
            if (!IsValidObjectId(fileId)) return null;
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return null;

            var updateBuilder = Builders<WorkspaceFile>.Update
                .Set(f => f.UpdatedAt, DateTime.UtcNow);

            if (request.Content != null)
                updateBuilder = updateBuilder
                    .Set(f => f.Content, request.Content)
                    .Set(f => f.Size, request.Content.Length);

            if (request.Name     != null) updateBuilder = updateBuilder.Set(f => f.Name,     request.Name);
            if (request.Path     != null) updateBuilder = updateBuilder.Set(f => f.Path,     request.Path);
            if (request.Language != null) updateBuilder = updateBuilder.Set(f => f.Language, request.Language);

            var updated = await _db.WorkspaceFiles.FindOneAndUpdateAsync(
                f => f.Id == fileId && f.ProjectId == projectId,
                updateBuilder,
                new FindOneAndUpdateOptions<WorkspaceFile> { ReturnDocument = ReturnDocument.After }
            );

            return updated != null ? MapToFileDto(updated) : null;
        }

        public async Task<bool> DeleteFileAsync(string projectId, string fileId, string userId)
        {
            if (!IsValidObjectId(fileId)) return false;
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return false;

            var result = await _db.WorkspaceFiles.DeleteOneAsync(f => f.Id == fileId && f.ProjectId == projectId);
            return result.DeletedCount > 0;
        }

        // --- Workspace State ---

        public async Task<WorkspaceStateDto?> GetWorkspaceStateAsync(string projectId, string userId)
        {
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return null;

            var state = await _db.WorkspaceStates
                .Find(w => w.ProjectId == projectId && w.UserId == userId)
                .FirstOrDefaultAsync();

            if (state == null)
                return new WorkspaceStateDto(projectId, new List<string>(), null, true, false, "analysis", DateTime.UtcNow);

            return MapToWorkspaceStateDto(state);
        }

        public async Task<WorkspaceStateDto?> SaveWorkspaceStateAsync(string projectId, string userId, SaveWorkspaceStateRequest request)
        {
            var project = await GetProjectAsync(projectId, userId);
            if (project == null) return null;

            var filter = Builders<WorkspaceState>.Filter.And(
                Builders<WorkspaceState>.Filter.Eq(w => w.ProjectId, projectId),
                Builders<WorkspaceState>.Filter.Eq(w => w.UserId, userId)
            );

            var updateBuilder = Builders<WorkspaceState>.Update
                .SetOnInsert(w => w.ProjectId, projectId)
                .SetOnInsert(w => w.UserId, userId)
                .Set(w => w.UpdatedAt, DateTime.UtcNow);

            if (request.OpenTabs != null)
                updateBuilder = updateBuilder.Set(w => w.OpenTabs, request.OpenTabs.Distinct().ToList());
            if (request.ActiveFileId != null)
                updateBuilder = updateBuilder.Set(w => w.ActiveFileId, request.ActiveFileId);
            if (request.IsTerminalOpen.HasValue)
                updateBuilder = updateBuilder.Set(w => w.IsTerminalOpen, request.IsTerminalOpen.Value);
            if (request.AiPanelOpen.HasValue)
                updateBuilder = updateBuilder.Set(w => w.AiPanelOpen, request.AiPanelOpen.Value);
            if (!string.IsNullOrWhiteSpace(request.AiTab))
                updateBuilder = updateBuilder.Set(w => w.AiTab, request.AiTab);

            var updated = await _db.WorkspaceStates.FindOneAndUpdateAsync(
                filter,
                updateBuilder,
                new FindOneAndUpdateOptions<WorkspaceState>
                {
                    IsUpsert = true,
                    ReturnDocument = ReturnDocument.After
                }
            );

            return MapToWorkspaceStateDto(updated);
        }

        private static ProjectDto MapToDto(Project p) =>
            new(p.Id, p.UserId, p.Name, p.Description, p.Language, p.Tags, p.IsPublic, p.CreatedAt, p.UpdatedAt);

        private static FileDto MapToFileDto(WorkspaceFile f) =>
            new(f.Id, f.ProjectId, f.Path, f.Name, f.Content, f.Language, f.Size, f.CreatedAt, f.UpdatedAt);

        private static WorkspaceStateDto MapToWorkspaceStateDto(WorkspaceState w) =>
            new(w.ProjectId, w.OpenTabs, w.ActiveFileId, w.IsTerminalOpen, w.AiPanelOpen, w.AiTab, w.UpdatedAt);
    }
}
