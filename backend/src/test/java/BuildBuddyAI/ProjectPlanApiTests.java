package BuildBuddyAI;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.LinkedHashMap;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ProjectPlanApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String registerAndGetToken(String email, String fullName, String password) throws Exception {
        String payload = objectMapper.writeValueAsString(new LinkedHashMap<>() {{
            put("fullName", fullName);
            put("email", email);
            put("password", password);
        }});

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.user.email").value(email.toLowerCase()))
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).path("token").asString();
    }

    @Test
    void healthEndpointReportsDatabaseUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.databaseStatus").value("UP"));
    }

    @Test
    void providersEndpointReturnsGeminiAndClaudeWithoutSecrets() throws Exception {
        mockMvc.perform(get("/api/ai/providers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id").value("GEMINI"))
                .andExpect(jsonPath("$[0].configured").value(false))
                .andExpect(jsonPath("$[1].id").value("CLAUDE"))
                .andExpect(jsonPath("$[1].configured").value(false));
    }

    @Test
    void protectedRoutesRejectMissingAndTamperedJwt() throws Exception {
        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer invalid.tampered.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void authRegisterDuplicateLoginAndMeWorkflow() throws Exception {
        String email = "auth-" + UUID.randomUUID() + "@example.com";
        String token = registerAndGetToken(email, "Alice Architect", "StrongPass123!");

        // Duplicate registration -> 409
        String dupBody = objectMapper.writeValueAsString(new LinkedHashMap<>() {{
            put("fullName", "Alice Again");
            put("email", email);
            put("password", "StrongPass123!");
        }});
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(dupBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLICT"));

        // Wrong password -> 401
        String badLogin = objectMapper.writeValueAsString(new LinkedHashMap<>() {{
            put("email", email);
            put("password", "WrongPassword!");
        }});
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badLogin))
                .andExpect(status().isUnauthorized());

        // Valid login -> 200
        String goodLogin = objectMapper.writeValueAsString(new LinkedHashMap<>() {{
            put("email", email);
            put("password", "StrongPass123!");
        }});
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(goodLogin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.fullName").value("Alice Architect"));

        // /me with token -> 200
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }

    @Test
    void generateWithoutApiKeyAndWithoutDemoModeReturns503() throws Exception {
        String token = registerAndGetToken("nokey-" + UUID.randomUUID() + "@example.com", "Key Tester", "StrongPass123!");
        String body = """
                {
                  "prompt": "Build an AI resume reviewer web app for computer science students",
                  "provider": "GEMINI",
                  "demoMode": false
                }
                """;
        mockMvc.perform(post("/api/projects/generate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("AI_KEY_MISSING"));
    }

    @Test
    void generateWithTooShortPromptReturnsValidationError() throws Exception {
        String token = registerAndGetToken("val-" + UUID.randomUUID() + "@example.com", "Val Tester", "StrongPass123!");
        String body = """
                {
                  "prompt": "tiny",
                  "provider": "CLAUDE",
                  "demoMode": true
                }
                """;
        mockMvc.perform(post("/api/projects/generate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.prompt").exists());
    }

    @Test
    void fullCrudRegenerateAndUserIsolationWorkflowWorks() throws Exception {
        String tokenA = registerAndGetToken("owner-" + UUID.randomUUID() + "@example.com", "Owner User", "StrongPass123!");
        String tokenB = registerAndGetToken("other-" + UUID.randomUUID() + "@example.com", "Other User", "StrongPass123!");

        String generatePayload = """
                {
                  "prompt": "Create a personal finance and budget tracker app with recurring bill alerts",
                  "provider": "GEMINI",
                  "targetAudience": "Students and freelancers",
                  "preferredStack": "React, Spring Boot, MySQL",
                  "saveImmediately": false,
                  "demoMode": true
                }
                """;

        MvcResult created = mockMvc.perform(post("/api/projects/generate")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(generatePayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.provider").value("GEMINI"))
                .andExpect(jsonPath("$.generationMode").value("DEMO_PREVIEW"))
                .andExpect(jsonPath("$.saved").value(false))
                .andExpect(jsonPath("$.version").value(1))
                .andExpect(jsonPath("$.plan.coreFeatures.length()", greaterThanOrEqualTo(4)))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(created.getResponse().getContentAsString());
        long id = createdJson.path("id").asLong();

        // Cross-user isolation: User B cannot read or delete User A's plan
        mockMvc.perform(get("/api/projects/" + id)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/projects/" + id)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // Mark saved
        mockMvc.perform(patch("/api/projects/" + id + "/saved")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"saved\": true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.saved").value(true));

        // Edit title & notes
        String updatePayload = objectMapper.writeValueAsString(new LinkedHashMap<>() {{
            put("title", "PocketLedger Pro");
            put("originalPrompt", createdJson.path("originalPrompt").asString());
            put("targetAudience", "Freelancers");
            put("preferredStack", "React, Spring Boot, MySQL");
            put("tags", "finance,mvp,portfolio");
            put("notes", "Great hackathon demo candidate");
            put("saved", true);
            put("plan", objectMapper.treeToValue(createdJson.path("plan"), Object.class));
        }});

        mockMvc.perform(put("/api/projects/" + id)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("PocketLedger Pro"))
                .andExpect(jsonPath("$.version").value(2));

        // Search
        mockMvc.perform(get("/api/projects")
                        .header("Authorization", "Bearer " + tokenA)
                        .param("q", "PocketLedger")
                        .param("savedOnly", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id));

        // Regenerate with CLAUDE in demo mode
        String regenPayload = """
                {
                  "provider": "CLAUDE",
                  "refinementInstructions": "Emphasize multi-currency tax reporting",
                  "demoMode": true
                }
                """;
        mockMvc.perform(post("/api/projects/" + id + "/regenerate")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regenPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.provider").value("CLAUDE"))
                .andExpect(jsonPath("$.version").value(3));

        // Export Markdown
        mockMvc.perform(get("/api/projects/" + id + "/export/markdown")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString(".md")))
                .andExpect(result -> org.junit.jupiter.api.Assertions.assertTrue(
                        result.getResponse().getContentAsString().contains("## Database Schema")
                ));

        // Stats
        mockMvc.perform(get("/api/projects/stats")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedProjects").value(1));

        // Delete
        mockMvc.perform(delete("/api/projects/" + id)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isNoContent());

        // Confirm 404 after delete
        mockMvc.perform(get("/api/projects/" + id)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }
}
