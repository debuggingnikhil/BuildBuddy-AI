package BuildBuddyAI.entity;

public enum ProjectComplexity {
    LOW,
    MEDIUM,
    HIGH,
    VERY_HIGH;

    public static ProjectComplexity fromString(String value) {
        if (value == null || value.isBlank()) {
            return MEDIUM;
        }
        String normalized = value.trim().toUpperCase().replace(' ', '_').replace('-', '_');
        return switch (normalized) {
            case "LOW", "SIMPLE", "EASY" -> LOW;
            case "MEDIUM", "MODERATE", "INTERMEDIATE" -> MEDIUM;
            case "HIGH", "COMPLEX", "ADVANCED" -> HIGH;
            case "VERY_HIGH", "VERYHIGH", "ENTERPRISE", "EXTREME" -> VERY_HIGH;
            default -> MEDIUM;
        };
    }
}
