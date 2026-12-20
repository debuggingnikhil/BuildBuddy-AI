package BuildBuddyAI.config;

import BuildBuddyAI.dto.GenerateProjectRequest;
import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.User;
import BuildBuddyAI.entity.UserRole;
import BuildBuddyAI.repository.ProjectPlanRepository;
import BuildBuddyAI.repository.UserRepository;
import BuildBuddyAI.service.ProjectPlanService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ProjectPlanRepository projectRepository;
    private final ProjectPlanService projectPlanService;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedSampleData;
    private final String demoEmail;
    private final String demoPassword;

    public DataSeeder(
            UserRepository userRepository,
            ProjectPlanRepository projectRepository,
            ProjectPlanService projectPlanService,
            PasswordEncoder passwordEncoder,
            @Value("${buildbuddy.seed-sample-data:true}") boolean seedSampleData,
            @Value("${buildbuddy.security.demo-user-email:demo@buildbuddy.ai}") String demoEmail,
            @Value("${buildbuddy.security.demo-user-password:DemoPass123!}") String demoPassword
    ) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.projectPlanService = projectPlanService;
        this.passwordEncoder = passwordEncoder;
        this.seedSampleData = seedSampleData;
        this.demoEmail = demoEmail.trim().toLowerCase(Locale.ROOT);
        this.demoPassword = demoPassword;
    }

    @Override
    public void run(String... args) {
        if (!seedSampleData) {
            return;
        }

        User demoUser = userRepository.findByEmailIgnoreCase(demoEmail).orElseGet(() -> {
            log.info("Seeding demo portfolio account: {}", demoEmail);
            User u = new User();
            u.setFullName("Demo Builder");
            u.setEmail(demoEmail);
            u.setPasswordHash(passwordEncoder.encode(demoPassword));
            u.setRole(UserRole.USER);
            return userRepository.save(u);
        });

        if (projectRepository.countByOwnerId(demoUser.getId()) > 0) {
            return;
        }

        log.info("Seeding 2 sample demo blueprints for {}", demoEmail);
        projectPlanService.generateAndSave(demoUser.getId(), new GenerateProjectRequest(
                "Build a smart personal budget tracker and subscription alert app with CSV import and monthly AI spending insights.",
                AiProvider.GEMINI,
                "College students and young professionals",
                "React, Vite, Spring Boot, MySQL",
                true,
                true
        ));
        projectPlanService.generateAndSave(demoUser.getId(), new GenerateProjectRequest(
                "Create an adaptive quiz and spaced-repetition study platform for CS students preparing for technical interviews.",
                AiProvider.CLAUDE,
                "Computer science students and bootcamp grads",
                "React, Spring Boot, PostgreSQL",
                true,
                true
        ));
    }
}
