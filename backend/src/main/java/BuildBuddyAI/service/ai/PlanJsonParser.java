package BuildBuddyAI.service.ai;

import BuildBuddyAI.dto.PlanSections;
import BuildBuddyAI.exception.InvalidPlanDataException;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.Collections;
import java.util.List;

@Component
public class PlanJsonParser {

    private final ObjectMapper objectMapper;

    public PlanJsonParser(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public PlanSections.StructuredPlan parse(String rawText) {
        String cleaned = extractJsonObject(rawText);
        try {
            PlanSections.StructuredPlan parsed = objectMapper.readValue(cleaned, PlanSections.StructuredPlan.class);
            if (parsed == null) {
                throw new InvalidPlanDataException("AI returned an empty project plan.");
            }
            return normalize(parsed);
        } catch (JacksonException ex) {
            throw new InvalidPlanDataException(
                    "Could not parse the AI-generated JSON blueprint. Try regenerating the plan.", ex
            );
        }
    }

    public String toJson(PlanSections.StructuredPlan plan) {
        try {
            return objectMapper.writeValueAsString(normalize(plan));
        } catch (JacksonException ex) {
            throw new InvalidPlanDataException("Failed to serialize project plan data.", ex);
        }
    }

    public PlanSections.StructuredPlan normalize(PlanSections.StructuredPlan p) {
        PlanSections.TechStackSpec ts = p.techStack() == null
                ? new PlanSections.TechStackSpec(List.of(), List.of(), List.of(), List.of(), List.of(), "")
                : new PlanSections.TechStackSpec(
                safeList(p.techStack().frontend()),
                safeList(p.techStack().backend()),
                safeList(p.techStack().database()),
                safeList(p.techStack().aiAndIntegrations()),
                safeList(p.techStack().devopsAndHosting()),
                safeText(p.techStack().justification(), "")
        );

        PlanSections.ArchitectureSpec arch = p.systemArchitecture() == null
                ? new PlanSections.ArchitectureSpec("", "Layered Monolith", List.of(), List.of(), "")
                : new PlanSections.ArchitectureSpec(
                safeText(p.systemArchitecture().summary(), ""),
                safeText(p.systemArchitecture().pattern(), "Layered Architecture"),
                safeList(p.systemArchitecture().components()),
                safeList(p.systemArchitecture().dataFlow()),
                safeText(p.systemArchitecture().deploymentStrategy(), "")
        );

        PlanSections.ComplexitySpec complexity = p.estimatedComplexity() == null
                ? new PlanSections.ComplexitySpec("MEDIUM", "6-8 weeks", "2-3 developers", "", List.of())
                : new PlanSections.ComplexitySpec(
                safeText(p.estimatedComplexity().level(), "MEDIUM"),
                safeText(p.estimatedComplexity().estimatedWeeks(), "6-8 weeks"),
                safeText(p.estimatedComplexity().recommendedTeamSize(), "2-3 developers"),
                safeText(p.estimatedComplexity().summary(), ""),
                safeList(p.estimatedComplexity().keyRisks())
        );

        return new PlanSections.StructuredPlan(
                safeText(p.projectTitle(), "Untitled Software Project"),
                safeText(p.overview(), ""),
                safeText(p.problemStatement(), ""),
                safeList(p.objectives()),
                safeList(p.functionalRequirements()),
                safeList(p.nonFunctionalRequirements()),
                safeList(p.coreFeatures()),
                ts,
                safeList(p.databaseSchema()),
                safeList(p.apiEndpoints()),
                arch,
                safeList(p.developmentRoadmap()),
                complexity,
                safeList(p.suggestedTags())
        );
    }

    private String extractJsonObject(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new InvalidPlanDataException("AI response was empty.");
        }
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
            trimmed = trimmed.trim();
        }
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return trimmed.substring(start, end + 1);
        }
        return trimmed;
    }

    private <T> List<T> safeList(List<T> list) {
        return list == null ? Collections.emptyList() : list;
    }

    private String safeText(String value, String fallback) {
        return value == null ? fallback : value.trim();
    }
}
