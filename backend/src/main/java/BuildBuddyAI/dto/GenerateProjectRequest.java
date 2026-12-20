package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GenerateProjectRequest(
        @NotBlank(message = "Please describe your project idea.")
        @Size(min = 12, max = 4000, message = "Project idea must be between 12 and 4000 characters.")
        String prompt,

        @NotNull(message = "Please select an AI provider (GEMINI or CLAUDE).")
        AiProvider provider,

        @Size(max = 250, message = "Target audience must be under 250 characters.")
        String targetAudience,

        @Size(max = 250, message = "Preferred stack must be under 250 characters.")
        String preferredStack,

        Boolean saveImmediately,

        Boolean demoMode
) {
}
