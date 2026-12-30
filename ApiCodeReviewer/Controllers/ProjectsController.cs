using ApiCodeReviewer.DTOs.Projects;
using ApiCodeReviewer.Infrastructure;
using ApiCodeReviewer.Services;
using Microsoft.AspNetCore.Mvc;

namespace ApiCodeReviewer.Controllers
{
    [ApiController]
    [Route("api/projects")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly ProjectService _projectService;

        public ProjectsController(ProjectService projectService)
        {
            _projectService = projectService;
        }

        private string UserId => HttpContext.Items["UserId"]?.ToString() ?? string.Empty;

        [HttpPost]
        public async Task<IActionResult> CreateProject([FromBody] CreateProjectRequest request)
        {
            var project = await _projectService.CreateProjectAsync(UserId, request);
            return Ok(project);
        }

        [HttpGet]
        public async Task<IActionResult> GetProjects()
        {
            var projects = await _projectService.GetUserProjectsAsync(UserId);
            return Ok(projects);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProject(string id)
        {
            var project = await _projectService.GetProjectAsync(id, UserId);
            if (project == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(project);
        }

        [HttpPatch("{id}")]
        public async Task<IActionResult> UpdateProject(string id, [FromBody] UpdateProjectRequest request)
        {
            var project = await _projectService.UpdateProjectAsync(id, UserId, request);
            if (project == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(project);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProject(string id)
        {
            var success = await _projectService.DeleteProjectAsync(id, UserId);
            if (!success) return NotFound(new { message = "Project not found or access denied" });
            return Ok();
        }

        // --- Files ---

        [HttpGet("{projectId}/files")]
        public async Task<IActionResult> GetFiles(string projectId)
        {
            var files = await _projectService.GetProjectFilesAsync(projectId, UserId);
            if (files == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(files);
        }

        [HttpPost("{projectId}/files")]
        public async Task<IActionResult> SaveFile(string projectId, [FromBody] SaveFileRequest request)
        {
            var file = await _projectService.SaveFileAsync(projectId, UserId, request);
            if (file == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(file);
        }

        [HttpPatch("{projectId}/files/{fileId}")]
        public async Task<IActionResult> UpdateFile(string projectId, string fileId, [FromBody] UpdateFileRequest request)
        {
            var file = await _projectService.UpdateFileAsync(projectId, fileId, UserId, request);
            if (file == null) return NotFound(new { message = "File not found or access denied" });
            return Ok(file);
        }

        [HttpDelete("{projectId}/files/{fileId}")]
        public async Task<IActionResult> DeleteFile(string projectId, string fileId)
        {
            var success = await _projectService.DeleteFileAsync(projectId, fileId, UserId);
            if (!success) return NotFound(new { message = "File not found or access denied" });
            return Ok();
        }

        // --- Workspace State ---

        [HttpGet("{projectId}/workspace")]
        public async Task<IActionResult> GetWorkspaceState(string projectId)
        {
            var state = await _projectService.GetWorkspaceStateAsync(projectId, UserId);
            if (state == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(state);
        }

        [HttpPost("{projectId}/workspace")]
        public async Task<IActionResult> SaveWorkspaceState(string projectId, [FromBody] SaveWorkspaceStateRequest request)
        {
            var state = await _projectService.SaveWorkspaceStateAsync(projectId, UserId, request);
            if (state == null) return NotFound(new { message = "Project not found or access denied" });
            return Ok(state);
        }
    }
}
