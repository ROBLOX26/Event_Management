package com.eventxpress.service;

import com.eventxpress.dto.AuthDtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.User;
import com.eventxpress.repository.RoleRepository;
import com.eventxpress.repository.UserRepository;
import com.eventxpress.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles registration, credential verification, JWT issuance, and profile updates.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(UserRepository userRepository, RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService,
                       NotificationService notificationService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
        User user = verifyCredentials(req.email(), req.password());
        String token = jwtService.generateToken(user);
        return new AuthDtos.AuthResponse(token, DtoMapper.toUserDto(user));
    }

    @Transactional
    public User authenticateForPortal(String email, String password) {
        return verifyCredentials(email, password);
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPhone(req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(User.Role.ATTENDEE);
        roleRepository.findByName(User.Role.ATTENDEE.name()).ifPresent(user::setRoleEntity);
        user.setStatus(User.UserStatus.ACTIVE);
        user.setOrganization(req.organization() == null || req.organization().isBlank() ? "Independent" : req.organization().trim());
        userRepository.save(user);

        notificationService.notify(user, "Welcome to EventXpress",
                "Your attendee account is ready. Browse upcoming conferences, workshops, concerts, and hackathons.");

        return new AuthDtos.AuthResponse(jwtService.generateToken(user), DtoMapper.toUserDto(user));
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return DtoMapper.toUserDto(user);
    }

    @Transactional
    public AuthDtos.UserDto updateProfile(Long userId, AuthDtos.ProfileUpdateRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        if (req.organization() != null) {
            user.setOrganization(req.organization().trim());
        }
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    private User verifyCredentials(String email, String password) {
        User user = userRepository.findByEmailIgnoreCase(email == null ? "" : email.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password."));
        if (user.getStatus() == User.UserStatus.SUSPENDED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account is suspended. Please contact support.");
        }
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            userRepository.save(user);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password.");
        }
        if (user.getFailedLoginAttempts() > 0) {
            user.setFailedLoginAttempts(0);
            userRepository.save(user);
        }
        return user;
    }
}
