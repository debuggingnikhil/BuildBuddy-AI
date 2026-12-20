package BuildBuddyAI.controller;

import BuildBuddyAI.dto.ProviderStatusResponse;
import BuildBuddyAI.service.AiPlannerService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiProviderController {

    private final AiPlannerService aiPlannerService;

    public AiProviderController(AiPlannerService aiPlannerService) {
        this.aiPlannerService = aiPlannerService;
    }

    @GetMapping("/providers")
    public List<ProviderStatusResponse> listProviders() {
        return aiPlannerService.listProviders();
    }
}
