package BuildBuddyAI.security;

import BuildBuddyAI.entity.User;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * RFC 7519 HS256 JWT token issuer and verifier implemented with standard JDK HMAC-SHA256
 * so there are zero third-party JWT version conflicts on Spring Boot 4 / JDK 26.
 */
@Service
public class JwtService {

    public record JwtClaims(Long userId, String email, String role, Instant expiresAt) {
    }

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();

    private final JwtProperties jwtProperties;
    private final ObjectMapper objectMapper;

    public JwtService(JwtProperties jwtProperties, ObjectMapper objectMapper) {
        this.jwtProperties = jwtProperties;
        this.objectMapper = objectMapper;
    }

    public String generateToken(User user) {
        long nowSec = Instant.now().getEpochSecond();
        long expSec = nowSec + Math.max(60L, jwtProperties.getExpirationMs() / 1000L);

        Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sub", String.valueOf(user.getId()));
        payload.put("email", user.getEmail());
        payload.put("role", user.getRole().name());
        payload.put("iat", nowSec);
        payload.put("exp", expSec);

        try {
            String headerB64 = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(header));
            String payloadB64 = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = headerB64 + "." + payloadB64;
            String signatureB64 = URL_ENCODER.encodeToString(hmacSha256(signingInput));
            return signingInput + "." + signatureB64;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign JWT token.", ex);
        }
    }

    public Optional<JwtClaims> verifyAndParse(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }

        try {
            String signingInput = parts[0] + "." + parts[1];
            byte[] expectedSig = hmacSha256(signingInput);
            byte[] providedSig = URL_DECODER.decode(parts[2]);

            if (!MessageDigest.isEqual(expectedSig, providedSig)) {
                return Optional.empty();
            }

            JsonNode headerNode = objectMapper.readTree(URL_DECODER.decode(parts[0]));
            if (!"HS256".equals(headerNode.path("alg").asString(""))) {
                return Optional.empty();
            }

            JsonNode payloadNode = objectMapper.readTree(URL_DECODER.decode(parts[1]));
            long expSec = payloadNode.path("exp").asLong(0L);
            Instant expiresAt = Instant.ofEpochSecond(expSec);
            if (expiresAt.isBefore(Instant.now())) {
                return Optional.empty();
            }

            String sub = payloadNode.path("sub").asString("");
            String email = payloadNode.path("email").asString("");
            String role = payloadNode.path("role").asString("USER");
            if (sub.isBlank() || email.isBlank()) {
                return Optional.empty();
            }

            return Optional.of(new JwtClaims(Long.parseLong(sub), email, role, expiresAt));
        } catch (Exception ignored) {
            return Optional.empty();
        }
    }

    public long getExpirationMs() {
        return jwtProperties.getExpirationMs();
    }

    private byte[] hmacSha256(String data) throws Exception {
        byte[] keyBytes = jwtProperties.getSecret().getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            // Derive a fixed 32-byte key if a short dev secret was supplied
            keyBytes = MessageDigest.getInstance("SHA-256").digest(keyBytes);
        }
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(keyBytes, HMAC_ALGORITHM));
        return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }
}
