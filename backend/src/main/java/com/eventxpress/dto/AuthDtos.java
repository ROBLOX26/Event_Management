package com.eventxpress.dto;

import com.eventxpress.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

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

    public record AuthResponse(String token, UserDto user) {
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
