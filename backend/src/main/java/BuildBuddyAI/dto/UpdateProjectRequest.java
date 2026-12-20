package BuildBuddyAI.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateProjectRequest(
        @NotBlank(message = "Project title is required.")
        @Size(max = 180, message = "Title must be under 180 characters.")
        String title,

        @Size(max = 4000, message = "Prompt must be under 4000 characters.")
        String originalPrompt,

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
