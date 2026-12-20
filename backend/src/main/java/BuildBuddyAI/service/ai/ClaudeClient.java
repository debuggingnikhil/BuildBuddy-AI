package BuildBuddyAI.service.ai;

import BuildBuddyAI.config.AiProperties;
import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.exception.AiProviderException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class ClaudeClient implements AiClient {

    private final AiProperties aiProperties;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public ClaudeClient(AiProperties aiProperties, HttpClient httpClient, ObjectMapper objectMapper) {
        this.aiProperties = aiProperties;
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public AiProvider provider() {
        return AiProvider.CLAUDE;
    }

    @Override
    public boolean isConfigured() {
        return aiProperties.getClaude().isConfigured();
    }

    @Override
    public String modelName() {
        return aiProperties.getClaude().getModel();
    }

    @Override
    public String generateRawPlanJson(String systemInstruction, String userPrompt) {
        if (!isConfigured()) {
            throw new AiProviderException(
                    "Anthropic Claude API key is not configured. Set the ANTHROPIC_API_KEY environment variable and restart the backend, or enable Demo Preview Mode.",
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI_KEY_MISSING"
            );
        }

        AiProperties.Claude cfg = aiProperties.getClaude();
        String baseUrl = cfg.getBaseUrl().replaceAll("/+$", "");
        String endpoint = baseUrl + "/messages";

        Map<String, Object> payload = Map.of(
                "model", cfg.getModel(),
                "max_tokens", 8192,
                "temperature", 0.35,
                "system", systemInstruction,
                "messages", List.of(
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        try {
            String requestBody = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .header("Content-Type", "application/json")
                    .header("x-api-key", cfg.getApiKey().trim())
                    .header("anthropic-version", cfg.getAnthropicVersion())
                    .timeout(Duration.ofSeconds(Math.max(15, aiProperties.getTimeoutSeconds())))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String details = extractErrorMessage(response.body());
                throw new AiProviderException(
                        "Claude API returned HTTP " + response.statusCode() + ": " + details,
                        HttpStatus.BAD_GATEWAY,
                        "AI_PROVIDER_ERROR"
                );
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode content = root.path("content");
            if (!content.isArray() || content.isEmpty()) {
                throw new AiProviderException(
                        "Claude returned no content blocks for this prompt.",
                        HttpStatus.BAD_GATEWAY,
                        "AI_EMPTY_RESPONSE"
                );
            }

            StringBuilder combined = new StringBuilder();
            for (JsonNode block : content) {
                if ("text".equals(block.path("type").asString(""))) {
                    combined.append(block.path("text").asString(""));
                }
            }
            String text = combined.toString().trim();
            if (text.isBlank()) {
                throw new AiProviderException(
                        "Claude returned an empty text response.",
                        HttpStatus.BAD_GATEWAY,
                        "AI_EMPTY_RESPONSE"
                );
            }
            return text;
        } catch (AiProviderException ex) {
            throw ex;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiProviderException("Claude request was interrupted.", HttpStatus.GATEWAY_TIMEOUT, "AI_INTERRUPTED", ex);
        } catch (IOException ex) {
            throw new AiProviderException(
                    "Unable to reach Anthropic Claude API. Check your internet connection and API configuration.",
                    HttpStatus.BAD_GATEWAY,
                    "AI_NETWORK_ERROR",
                    ex
            );
        }
    }

    private String extractErrorMessage(String body) {
        try {
            JsonNode node = objectMapper.readTree(body);
            String msg = node.path("error").path("message").asString("");
            return msg.isBlank() ? truncate(body, 220) : msg;
        } catch (Exception ignored) {
            return truncate(body, 220);
        }
    }

    private String truncate(String s, int max) {
        if (s == null) return "Unknown error";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }
}
