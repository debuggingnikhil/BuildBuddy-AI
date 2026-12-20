package BuildBuddyAI.entity;

public enum AiProvider {
    GEMINI("Google Gemini", "GEMINI_API_KEY"),
    CLAUDE("Anthropic Claude", "ANTHROPIC_API_KEY");

    private final String displayName;
    private final String envVarName;

    AiProvider(String displayName, String envVarName) {
        this.displayName = displayName;
        this.envVarName = envVarName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getEnvVarName() {
        return envVarName;
    }
}
