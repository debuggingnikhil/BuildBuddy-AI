package BuildBuddyAI.dto;

import java.util.List;

public class PlanSections {

    public record FeatureItem(
            String name,
            String description,
            String priority
    ) {
    }

    public record TechStackSpec(
            List<String> frontend,
            List<String> backend,
            List<String> database,
            List<String> aiAndIntegrations,
            List<String> devopsAndHosting,
            String justification
    ) {
    }

    public record SchemaColumn(
            String name,
            String type,
            String constraints
    ) {
    }

    public record SchemaTable(
            String name,
            String description,
            List<SchemaColumn> columns,
            List<String> relationships
    ) {
    }

    public record ApiEndpointItem(
            String method,
            String path,
            String description,
            String requestBody,
            String responseBody,
            boolean authRequired
    ) {
    }

    public record ArchitectureComponent(
            String name,
            String role,
            String technology
    ) {
    }

    public record ArchitectureSpec(
            String summary,
            String pattern,
            List<ArchitectureComponent> components,
            List<String> dataFlow,
            String deploymentStrategy
    ) {
    }

    public record RoadmapPhase(
            String phase,
            String title,
            String duration,
            List<String> deliverables
    ) {
    }

    public record ComplexitySpec(
            String level,
            String estimatedWeeks,
            String recommendedTeamSize,
            String summary,
            List<String> keyRisks
    ) {
    }

    public record StructuredPlan(
            String projectTitle,
            String overview,
            String problemStatement,
            List<String> objectives,
            List<String> functionalRequirements,
            List<String> nonFunctionalRequirements,
            List<FeatureItem> coreFeatures,
            TechStackSpec techStack,
            List<SchemaTable> databaseSchema,
            List<ApiEndpointItem> apiEndpoints,
            ArchitectureSpec systemArchitecture,
            List<RoadmapPhase> developmentRoadmap,
            ComplexitySpec estimatedComplexity,
            List<String> suggestedTags
    ) {
    }
}
