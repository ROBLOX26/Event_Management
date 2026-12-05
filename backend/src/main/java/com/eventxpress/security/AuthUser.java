package com.eventxpress.security;

import com.eventxpress.model.User;

/**
 * Authenticated principal placed in the Spring Security context after JWT verification.
 */
public record AuthUser(Long id, String email, User.Role role) {
}
