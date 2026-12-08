package com.eventxpress.dto;

import com.eventxpress.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 10, max = 20) String phone,
            @NotBlank @Size(min = 6, max = 100) String password,
            @Size(max = 120) String organization
    ) {
    }

    public record UserDto(
            Long id,
            String fullName,
            String email,
            String phone,
            User.Role role,
            User.UserStatus status,
            String organization,
            LocalDateTime createdAt
    ) {
    }

    /**
     * Unified AuthResponse compatible with both Web (`token`, `user`)
     * and Android Staff/Attendee clients (`userId`, `fullName`, `email`, `role`, `authorities`).
     */
    public record AuthResponse(
            String token,
            UserDto user,
            Long userId,
            String fullName,
            String email,
            User.Role role,
            List<String> authorities
    ) {
        public AuthResponse(String token, UserDto user) {
            this(
                    token,
                    user,
                    user.id(),
                    user.fullName(),
                    user.email(),
                    user.role(),
                    user.role() == User.Role.ADMIN || user.role() == User.Role.ORGANIZER
                            ? List.of("checkin:write", "events:write", "bookings:write")
                            : List.of("bookings:write")
            );
        }
    }

    public record ProfileUpdateRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Size(min = 10, max = 20) String phone,
            @Size(max = 120) String organization
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {
    }
}
