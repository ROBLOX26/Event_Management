package com.eventxpress.web;

import com.eventxpress.model.User;

import java.io.Serializable;

/**
 * Serializable attendee summary stored inside {@link jakarta.servlet.http.HttpSession}.
 */
public record PortalUser(long id, String fullName, String email, User.Role role) implements Serializable {
}
