package BuildBuddyAI.dto;

import BuildBuddyAI.entity.AiProvider;

public record ProviderStatusResponse(
        AiProvider id,
        String displayName,
        String model,
        boolean configured,
        String envVarName,
        String description
) {
}
