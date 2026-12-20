package BuildBuddyAI.dto;

import BuildBuddyAI.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
            String fullName,

            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            @Size(max = 180)
            String email,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 128, message = "Password must be at least 8 characters long.")
            String password
    ) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required.")
            @Email(message = "Please enter a valid email address.")
            String email,

            @NotBlank(message = "Password is required.")
            String password
    ) {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            UserRole role,
            Instant createdAt
    ) {
    }

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            UserResponse user
    ) {
    }
}
