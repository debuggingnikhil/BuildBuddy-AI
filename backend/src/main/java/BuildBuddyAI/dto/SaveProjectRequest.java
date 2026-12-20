package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.GenerationMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SaveProjectRequest(
        @NotBlank(message = "Project title is required.")
        @Size(max = 180, message = "Title must be under 180 characters.")
        String title,

        @NotBlank(message = "Original prompt is required.")
        @Size(max = 4000, message = "Prompt must be under 4000 characters.")
        String originalPrompt,

        @NotNull(message = "AI provider is required.")
        AiProvider provider,

        GenerationMode generationMode,

        @Size(max = 80)
        String modelName,

        @Size(max = 250)
        String targetAudience,

        @Size(max = 250)
        String preferredStack,

        @Size(max = 300)
        String tags,

        @Size(max = 4000)
        String notes,

        Boolean saved,

        @NotNull(message = "Structured plan payload is required.")
        PlanSections.StructuredPlan plan
) {
}
