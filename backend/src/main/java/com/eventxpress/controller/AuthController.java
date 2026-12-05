package com.eventxpress.controller;

import com.eventxpress.dto.AuthDtos;
import com.eventxpress.security.AuthUser;
import com.eventxpress.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Authentication and profile endpoints ({@code /api/auth/**} and {@code /api/profile}).
 */
@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/auth/login")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/auth/register")
    public ResponseEntity<AuthDtos.AuthResponse> register(@Valid @RequestBody AuthDtos.RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @GetMapping("/profile")
    public AuthDtos.UserDto getProfile(@AuthenticationPrincipal AuthUser user) {
        return authService.getProfile(user.id());
    }

    @PatchMapping("/profile")
    public AuthDtos.UserDto updateProfile(@AuthenticationPrincipal AuthUser user,
                                          @Valid @RequestBody AuthDtos.ProfileUpdateRequest req) {
        return authService.updateProfile(user.id(), req);
    }

    @PostMapping("/profile/password")
    public ResponseEntity<Void> changePassword(@AuthenticationPrincipal AuthUser user,
                                               @Valid @RequestBody AuthDtos.ChangePasswordRequest req) {
        authService.changePassword(user.id(), req);
        return ResponseEntity.noContent().build();
    }
}
