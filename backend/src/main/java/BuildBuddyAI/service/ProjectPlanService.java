package BuildBuddyAI.service;

import BuildBuddyAI.dto.DashboardStatsResponse;
import BuildBuddyAI.dto.GenerateProjectRequest;
import BuildBuddyAI.dto.PlanSections;
import BuildBuddyAI.dto.ProjectPlanResponse;
import BuildBuddyAI.dto.ProjectSummaryResponse;
import BuildBuddyAI.dto.RegenerateProjectRequest;
import BuildBuddyAI.dto.SaveProjectRequest;
import BuildBuddyAI.dto.UpdateProjectRequest;
import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.GenerationMode;
import BuildBuddyAI.entity.ProjectComplexity;
import BuildBuddyAI.entity.ProjectPlan;
import BuildBuddyAI.entity.User;
import BuildBuddyAI.exception.ResourceNotFoundException;
import BuildBuddyAI.repository.ProjectPlanRepository;
import BuildBuddyAI.service.ai.PlanJsonParser;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProjectPlanService {

    private final ProjectPlanRepository repository;
    private final AiPlannerService aiPlannerService;
    private final PlanJsonParser planJsonParser;
    private final AuthService authService;

    public ProjectPlanService(
            ProjectPlanRepository repository,
            AiPlannerService aiPlannerService,
            PlanJsonParser planJsonParser,
            AuthService authService
    ) {
        this.repository = repository;
        this.aiPlannerService = aiPlannerService;
        this.planJsonParser = planJsonParser;
        this.authService = authService;
    }

    @Transactional
    public ProjectPlanResponse generateAndSave(Long ownerId, GenerateProjectRequest req) {
        User owner = authService.findUser(ownerId);
        boolean demoMode = Boolean.TRUE.equals(req.demoMode());
        boolean saveImmediately = req.saveImmediately() == null || req.saveImmediately();

        AiPlannerService.GenerationResult result = aiPlannerService.generate(
                req.prompt(),
                req.provider(),
                req.targetAudience(),
                req.preferredStack(),
                null,
                demoMode
        );

        PlanSections.StructuredPlan plan = result.plan();
        ProjectPlan entity = new ProjectPlan();
        entity.setOwner(owner);
        entity.setTitle(plan.projectTitle());
        entity.setOriginalPrompt(req.prompt().trim());
        entity.setProvider(result.provider());
        entity.setGenerationMode(result.mode());
        entity.setModelName(result.modelName());
        entity.setTargetAudience(trimToNull(req.targetAudience()));
        entity.setPreferredStack(trimToNull(req.preferredStack()));
        entity.setSaved(saveImmediately);
        entity.setVersion(1);
        applyStructuredPlan(entity, plan);
        entity.setTags(joinTags(plan.suggestedTags()));

        return toResponse(repository.save(entity));
    }

    @Transactional
    public ProjectPlanResponse createProject(Long ownerId, SaveProjectRequest req) {
        User owner = authService.findUser(ownerId);
        PlanSections.StructuredPlan normalized = planJsonParser.normalize(req.plan());
        ProjectPlan entity = new ProjectPlan();
        entity.setOwner(owner);
        entity.setTitle(req.title().trim());
        entity.setOriginalPrompt(req.originalPrompt().trim());
        entity.setProvider(req.provider());
        entity.setGenerationMode(req.generationMode() == null ? GenerationMode.LIVE_AI : req.generationMode());
        entity.setModelName(trimToNull(req.modelName()));
        entity.setTargetAudience(trimToNull(req.targetAudience()));
        entity.setPreferredStack(trimToNull(req.preferredStack()));
        entity.setTags(req.tags() != null ? normalizeTagCsv(req.tags()) : joinTags(normalized.suggestedTags()));
        entity.setNotes(trimToNull(req.notes()));
        entity.setSaved(req.saved() == null || req.saved());
        entity.setVersion(1);
        applyStructuredPlan(entity, normalized);

        return toResponse(repository.save(entity));
    }

    @Transactional(readOnly = true)
    public List<ProjectSummaryResponse> listProjects(
            Long ownerId,
            String query,
            AiProvider provider,
            ProjectComplexity complexity,
            Boolean savedOnly,
            String sort
    ) {
        Sort sortSpec = resolveSort(sort);
        List<ProjectPlan> all = repository.findByOwnerId(ownerId, sortSpec);
        String needle = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);

        return all.stream()
                .filter(p -> !Boolean.TRUE.equals(savedOnly) || p.isSaved())
                .filter(p -> provider == null || p.getProvider() == provider)
                .filter(p -> complexity == null || p.getComplexity() == complexity)
                .filter(p -> needle.isEmpty() || matchesSearch(p, needle))
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectPlanResponse getById(Long ownerId, Long id) {
        return toResponse(findOwnedEntity(ownerId, id));
    }

    @Transactional
    public ProjectPlanResponse updateProject(Long ownerId, Long id, UpdateProjectRequest req) {
        ProjectPlan entity = findOwnedEntity(ownerId, id);
        PlanSections.StructuredPlan normalized = planJsonParser.normalize(req.plan());

        entity.setTitle(req.title().trim());
        if (req.originalPrompt() != null && !req.originalPrompt().isBlank()) {
            entity.setOriginalPrompt(req.originalPrompt().trim());
        }
        if (req.targetAudience() != null) {
            entity.setTargetAudience(trimToNull(req.targetAudience()));
        }
        if (req.preferredStack() != null) {
            entity.setPreferredStack(trimToNull(req.preferredStack()));
        }
        if (req.tags() != null) {
            entity.setTags(normalizeTagCsv(req.tags()));
        }
        if (req.notes() != null) {
            entity.setNotes(trimToNull(req.notes()));
        }
        if (req.saved() != null) {
            entity.setSaved(req.saved());
        }
        applyStructuredPlan(entity, normalized);
        entity.setVersion(entity.getVersion() + 1);

        return toResponse(repository.save(entity));
    }

    @Transactional
    public ProjectPlanResponse updateSavedStatus(Long ownerId, Long id, boolean saved) {
        ProjectPlan entity = findOwnedEntity(ownerId, id);
        entity.setSaved(saved);
        return toResponse(repository.save(entity));
    }

    @Transactional
    public ProjectPlanResponse regenerateProject(Long ownerId, Long id, RegenerateProjectRequest req) {
        ProjectPlan entity = findOwnedEntity(ownerId, id);
        boolean demoMode = Boolean.TRUE.equals(req.demoMode());

        AiPlannerService.GenerationResult result = aiPlannerService.generate(
                entity.getOriginalPrompt(),
                req.provider(),
                entity.getTargetAudience(),
                entity.getPreferredStack(),
                req.refinementInstructions(),
                demoMode
        );

        PlanSections.StructuredPlan plan = result.plan();
        entity.setTitle(plan.projectTitle());
        entity.setProvider(result.provider());
        entity.setGenerationMode(result.mode());
        entity.setModelName(result.modelName());
        applyStructuredPlan(entity, plan);
        if (plan.suggestedTags() != null && !plan.suggestedTags().isEmpty()) {
            entity.setTags(joinTags(plan.suggestedTags()));
        }
        entity.setVersion(entity.getVersion() + 1);

        return toResponse(repository.save(entity));
    }

    @Transactional
    public void deleteProject(Long ownerId, Long id) {
        ProjectPlan entity = findOwnedEntity(ownerId, id);
        repository.delete(entity);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(Long ownerId) {
        long total = repository.countByOwnerId(ownerId);
        long saved = repository.countByOwnerIdAndSavedTrue(ownerId);
        long gemini = repository.countByOwnerIdAndProvider(ownerId, AiProvider.GEMINI);
        long claude = repository.countByOwnerIdAndProvider(ownerId, AiProvider.CLAUDE);

        Map<String, Long> complexityBreakdown = new LinkedHashMap<>();
        for (ProjectComplexity c : ProjectComplexity.values()) {
            complexityBreakdown.put(c.name(), repository.countByOwnerIdAndComplexity(ownerId, c));
        }

        List<ProjectSummaryResponse> recent = repository.findTop5ByOwnerIdOrderByUpdatedAtDesc(ownerId).stream()
                .map(this::toSummary)
                .toList();

        return new DashboardStatsResponse(total, saved, gemini, claude, complexityBreakdown, recent);
    }

    @Transactional(readOnly = true)
    public String exportAsMarkdown(Long ownerId, Long id) {
        return MarkdownExporter.toMarkdown(getById(ownerId, id));
    }

    private ProjectPlan findOwnedEntity(Long ownerId, Long id) {
        return repository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Project plan with ID " + id + " was not found."));
    }

    private void applyStructuredPlan(ProjectPlan entity, PlanSections.StructuredPlan plan) {
        entity.setOverview(plan.overview());
        entity.setProblemStatement(plan.problemStatement());
        String complexityLevel = plan.estimatedComplexity() != null ? plan.estimatedComplexity().level() : "MEDIUM";
        entity.setComplexity(ProjectComplexity.fromString(complexityLevel));
        String weeks = plan.estimatedComplexity() != null ? plan.estimatedComplexity().estimatedWeeks() : "6-8 weeks";
        entity.setEstimatedTimeline(weeks);
        entity.setPlanJson(planJsonParser.toJson(plan));
    }

    private ProjectPlanResponse toResponse(ProjectPlan entity) {
        PlanSections.StructuredPlan parsed = planJsonParser.parse(entity.getPlanJson());
        return new ProjectPlanResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getOriginalPrompt(),
                entity.getProvider(),
                entity.getGenerationMode(),
                entity.getModelName(),
                entity.getComplexity(),
                entity.getEstimatedTimeline(),
                entity.getTargetAudience(),
                entity.getPreferredStack(),
                splitTags(entity.getTags()),
                entity.getNotes(),
                entity.isSaved(),
                entity.getVersion(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                parsed
        );
    }

    private ProjectSummaryResponse toSummary(ProjectPlan entity) {
        int featureCount = 0;
        int tableCount = 0;
        int endpointCount = 0;
        try {
            PlanSections.StructuredPlan parsed = planJsonParser.parse(entity.getPlanJson());
            featureCount = parsed.coreFeatures().size();
            tableCount = parsed.databaseSchema().size();
            endpointCount = parsed.apiEndpoints().size();
        } catch (Exception ignored) {
            // Keep summary listing resilient
        }

        return new ProjectSummaryResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getOverview(),
                entity.getProvider(),
                entity.getGenerationMode(),
                entity.getModelName(),
                entity.getComplexity(),
                entity.getEstimatedTimeline(),
                splitTags(entity.getTags()),
                entity.isSaved(),
                entity.getVersion(),
                featureCount,
                tableCount,
                endpointCount,
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private boolean matchesSearch(ProjectPlan p, String needle) {
        return contains(p.getTitle(), needle)
                || contains(p.getOverview(), needle)
                || contains(p.getOriginalPrompt(), needle)
                || contains(p.getTags(), needle);
    }

    private boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }

    private Sort resolveSort(String sort) {
        if (sort == null) return Sort.by(Sort.Direction.DESC, "updatedAt");
        return switch (sort.trim().toLowerCase(Locale.ROOT)) {
            case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt");
            case "title" -> Sort.by(Sort.Direction.ASC, "title");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "updatedAt");
        };
    }

    private List<String> splitTags(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .sorted(Comparator.naturalOrder())
                .toList();
    }

    private String joinTags(List<String> tags) {
        if (tags == null || tags.isEmpty()) return "";
        return tags.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .distinct()
                .limit(8)
                .collect(Collectors.joining(","));
    }

    private String normalizeTagCsv(String csv) {
        return joinTags(Arrays.asList(csv.split(",")));
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
