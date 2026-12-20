package BuildBuddyAI.controller;

import BuildBuddyAI.dto.DashboardStatsResponse;
import BuildBuddyAI.dto.GenerateProjectRequest;
import BuildBuddyAI.dto.ProjectPlanResponse;
import BuildBuddyAI.dto.ProjectSummaryResponse;
import BuildBuddyAI.dto.RegenerateProjectRequest;
import BuildBuddyAI.dto.SaveProjectRequest;
import BuildBuddyAI.dto.UpdateProjectRequest;
import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.ProjectComplexity;
import BuildBuddyAI.security.JwtService;
import BuildBuddyAI.service.ProjectPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
public class ProjectPlanController {

    private final ProjectPlanService projectPlanService;

    public ProjectPlanController(ProjectPlanService projectPlanService) {
        this.projectPlanService = projectPlanService;
    }

    @PostMapping("/generate")
    public ResponseEntity<ProjectPlanResponse> generatePlan(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @Valid @RequestBody GenerateProjectRequest request
    ) {
        ProjectPlanResponse created = projectPlanService.generateAndSave(user.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping
    public ResponseEntity<ProjectPlanResponse> saveProject(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @Valid @RequestBody SaveProjectRequest request
    ) {
        ProjectPlanResponse created = projectPlanService.createProject(user.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<ProjectSummaryResponse> listProjects(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) AiProvider provider,
            @RequestParam(required = false) ProjectComplexity complexity,
            @RequestParam(required = false) Boolean savedOnly,
            @RequestParam(required = false, defaultValue = "updated") String sort
    ) {
        return projectPlanService.listProjects(user.userId(), q, provider, complexity, savedOnly, sort);
    }

    @GetMapping("/stats")
    public DashboardStatsResponse getStats(@AuthenticationPrincipal JwtService.JwtClaims user) {
        return projectPlanService.getDashboardStats(user.userId());
    }

    @GetMapping("/{id}")
    public ProjectPlanResponse getProject(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id
    ) {
        return projectPlanService.getById(user.userId(), id);
    }

    @PutMapping("/{id}")
    public ProjectPlanResponse updateProject(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id,
            @Valid @RequestBody UpdateProjectRequest request
    ) {
        return projectPlanService.updateProject(user.userId(), id, request);
    }

    @PatchMapping("/{id}/saved")
    public ProjectPlanResponse toggleSaved(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean saved = Boolean.TRUE.equals(body.getOrDefault("saved", true));
        return projectPlanService.updateSavedStatus(user.userId(), id, saved);
    }

    @PostMapping("/{id}/regenerate")
    public ProjectPlanResponse regenerateProject(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id,
            @Valid @RequestBody RegenerateProjectRequest request
    ) {
        return projectPlanService.regenerateProject(user.userId(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id
    ) {
        projectPlanService.deleteProject(user.userId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/export/markdown")
    public ResponseEntity<String> exportMarkdown(
            @AuthenticationPrincipal JwtService.JwtClaims user,
            @PathVariable Long id
    ) {
        ProjectPlanResponse project = projectPlanService.getById(user.userId(), id);
        String markdown = projectPlanService.exportAsMarkdown(user.userId(), id);
        String filename = project.title()
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        if (filename.isBlank()) filename = "buildbuddy-plan-" + id;

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + ".md\"")
                .contentType(MediaType.parseMediaType("text/markdown; charset=UTF-8"))
                .body(markdown);
    }
}
