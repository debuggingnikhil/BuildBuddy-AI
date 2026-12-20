package BuildBuddyAI.service.ai;

import BuildBuddyAI.entity.AiProvider;

public interface AiClient {
    AiProvider provider();

    boolean isConfigured();

    String modelName();

    String generateRawPlanJson(String systemInstruction, String userPrompt);
}
