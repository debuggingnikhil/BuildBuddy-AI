package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.GenerationMode;
import BuildBuddyAI.entity.ProjectComplexity;

import java.time.Instant;
import java.util.List;

public record ProjectPlanResponse(
        Long id,
        String title,
        String originalPrompt,
        AiProvider provider,
        GenerationMode generationMode,
        String modelName,
        ProjectComplexity complexity,
        String estimatedTimeline,
        String targetAudience,
        String preferredStack,
        List<String> tags,
        String notes,
        boolean saved,
        int version,
        Instant createdAt,
        Instant updatedAt,
        PlanSections.StructuredPlan plan
) {
}
