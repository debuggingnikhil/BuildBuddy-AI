package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegenerateProjectRequest(
        @NotNull(message = "Please select an AI provider.")
        AiProvider provider,

        @Size(max = 1500, message = "Refinement instructions must be under 1500 characters.")
        String refinementInstructions,

        Boolean demoMode
) {
}
