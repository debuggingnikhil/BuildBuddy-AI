package BuildBuddyAI.dto;

import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
        long totalProjects,
        long savedProjects,
        long geminiProjects,
        long claudeProjects,
        Map<String, Long> complexityBreakdown,
        List<ProjectSummaryResponse> recentProjects
) {
}
