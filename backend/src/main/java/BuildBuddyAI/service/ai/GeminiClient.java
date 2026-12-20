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
public class GeminiClient implements AiClient {

    private final AiProperties aiProperties;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GeminiClient(AiProperties aiProperties, HttpClient httpClient, ObjectMapper objectMapper) {
        this.aiProperties = aiProperties;
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public AiProvider provider() {
        return AiProvider.GEMINI;
    }

    @Override
    public boolean isConfigured() {
        return aiProperties.getGemini().isConfigured();
    }

    @Override
    public String modelName() {
        return aiProperties.getGemini().getModel();
    }

    @Override
    public String generateRawPlanJson(String systemInstruction, String userPrompt) {
        if (!isConfigured()) {
            throw new AiProviderException(
                    "Google Gemini API key is not configured. Set the GEMINI_API_KEY environment variable and restart the backend, or enable Demo Preview Mode.",
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI_KEY_MISSING"
            );
        }

        AiProperties.Gemini cfg = aiProperties.getGemini();
        String baseUrl = cfg.getBaseUrl().replaceAll("/+$", "");
        String endpoint = baseUrl + "/models/" + cfg.getModel() + ":generateContent?key=" + cfg.getApiKey().trim();

        Map<String, Object> payload = Map.of(
                "system_instruction", Map.of(
                        "parts", List.of(Map.of("text", systemInstruction))
                ),
                "contents", List.of(
                        Map.of(
                                "role", "user",
                                "parts", List.of(Map.of("text", userPrompt))
                        )
                ),
                "generationConfig", Map.of(
                        "temperature", 0.4,
                        "responseMimeType", "application/json",
                        "maxOutputTokens", 8192
                )
        );

        try {
            String requestBody = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(Math.max(15, aiProperties.getTimeoutSeconds())))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String details = extractErrorMessage(response.body());
                HttpStatus mapped = response.statusCode() == 401 || response.statusCode() == 403
                        ? HttpStatus.BAD_GATEWAY
                        : HttpStatus.BAD_GATEWAY;
                throw new AiProviderException(
                        "Gemini API returned HTTP " + response.statusCode() + ": " + details,
                        mapped,
                        "AI_PROVIDER_ERROR"
                );
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                throw new AiProviderException(
                        "Gemini returned no candidates for this prompt. Please refine your prompt and try again.",
                        HttpStatus.BAD_GATEWAY,
                        "AI_EMPTY_RESPONSE"
                );
            }
            String text = candidates.get(0).path("content").path("parts").path(0).path("text").asString("");
            if (text.isBlank()) {
                throw new AiProviderException(
                        "Gemini returned an empty response body.",
                        HttpStatus.BAD_GATEWAY,
                        "AI_EMPTY_RESPONSE"
                );
            }
            return text;
        } catch (AiProviderException ex) {
            throw ex;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiProviderException("Gemini request was interrupted.", HttpStatus.GATEWAY_TIMEOUT, "AI_INTERRUPTED", ex);
        } catch (IOException ex) {
            throw new AiProviderException(
                    "Unable to reach Google Gemini API. Check your internet connection and API configuration.",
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
