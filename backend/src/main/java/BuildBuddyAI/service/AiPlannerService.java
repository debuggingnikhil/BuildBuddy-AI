package BuildBuddyAI.service;

import BuildBuddyAI.dto.PlanSections;
import BuildBuddyAI.dto.ProviderStatusResponse;
import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.GenerationMode;
import BuildBuddyAI.exception.AiProviderException;
import BuildBuddyAI.service.ai.AiClient;
import BuildBuddyAI.service.ai.DemoPlanGenerator;
import BuildBuddyAI.service.ai.PlanJsonParser;
import BuildBuddyAI.service.ai.PlanPromptBuilder;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class AiPlannerService {

    public record GenerationResult(
            PlanSections.StructuredPlan plan,
            AiProvider provider,
            GenerationMode mode,
            String modelName
    ) {
    }

    private final Map<AiProvider, AiClient> clientsByProvider = new EnumMap<>(AiProvider.class);
    private final PlanJsonParser planJsonParser;
    private final DemoPlanGenerator demoPlanGenerator;

    public AiPlannerService(
            List<AiClient> clients,
            PlanJsonParser planJsonParser,
            DemoPlanGenerator demoPlanGenerator
    ) {
        for (AiClient client : clients) {
            this.clientsByProvider.put(client.provider(), client);
        }
        this.planJsonParser = planJsonParser;
        this.demoPlanGenerator = demoPlanGenerator;
    }

    public List<ProviderStatusResponse> listProviders() {
        return List.of(
                buildStatus(AiProvider.GEMINI, "Fast structured JSON generation via Google Gemini REST API."),
                buildStatus(AiProvider.CLAUDE, "Deep architectural reasoning via Anthropic Messages API.")
        );
    }

    public GenerationResult generate(
            String prompt,
            AiProvider provider,
            String targetAudience,
            String preferredStack,
            String refinementInstructions,
            boolean demoMode
    ) {
        AiClient client = clientsByProvider.get(provider);
        if (client == null) {
            throw new AiProviderException("Unsupported AI provider: " + provider, HttpStatus.BAD_REQUEST, "UNSUPPORTED_PROVIDER");
        }

        if (demoMode) {
            PlanSections.StructuredPlan demoPlan = demoPlanGenerator.generate(
                    prompt, targetAudience, preferredStack, refinementInstructions
            );
            return new GenerationResult(
                    planJsonParser.normalize(demoPlan),
                    provider,
                    GenerationMode.DEMO_PREVIEW,
                    "demo-blueprint-v1"
            );
        }

        String systemInstruction = PlanPromptBuilder.systemInstruction();
        String userPrompt = PlanPromptBuilder.buildUserPrompt(prompt, targetAudience, preferredStack, refinementInstructions);
        String rawJson = client.generateRawPlanJson(systemInstruction, userPrompt);
        PlanSections.StructuredPlan parsed = planJsonParser.parse(rawJson);

        return new GenerationResult(
                parsed,
                provider,
                GenerationMode.LIVE_AI,
                client.modelName()
        );
    }

    private ProviderStatusResponse buildStatus(AiProvider provider, String description) {
        AiClient client = clientsByProvider.get(provider);
        boolean configured = client != null && client.isConfigured();
        String model = client != null ? client.modelName() : "unavailable";
        return new ProviderStatusResponse(
                provider,
                provider.getDisplayName(),
                model,
                configured,
                provider.getEnvVarName(),
                description
        );
    }
}
