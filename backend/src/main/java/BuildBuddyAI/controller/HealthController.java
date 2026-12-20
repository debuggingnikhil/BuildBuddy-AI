package BuildBuddyAI.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> checkHealth() {
        String dbStatus = "DOWN";
        String dbProduct = "unknown";
        try (Connection conn = dataSource.getConnection()) {
            if (conn.isValid(2)) {
                dbStatus = "UP";
                dbProduct = conn.getMetaData().getDatabaseProductName();
            }
        } catch (Exception ignored) {
            dbStatus = "DOWN";
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP".equals(dbStatus) ? "UP" : "DEGRADED");
        body.put("service", "BuildBuddy AI Backend");
        body.put("version", "1.0.0");
        body.put("database", dbProduct);
        body.put("databaseStatus", dbStatus);
        body.put("timestamp", Instant.now());
        return ResponseEntity.ok(body);
    }
}
