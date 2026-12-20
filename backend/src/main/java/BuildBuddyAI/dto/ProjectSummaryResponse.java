package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.GenerationMode;
import BuildBuddyAI.entity.ProjectComplexity;

import java.time.Instant;
import java.util.List;

public record ProjectSummaryResponse(
        Long id,
        String title,
        String overview,
        AiProvider provider,
        GenerationMode generationMode,
        String modelName,
        ProjectComplexity complexity,
        String estimatedTimeline,
        List<String> tags,
        boolean saved,
        int version,
        int featureCount,
        int tableCount,
        int endpointCount,
        Instant createdAt,
        Instant updatedAt
) {
}
