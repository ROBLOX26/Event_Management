package com.eventxpress.web;

import com.eventxpress.exception.EventNotFoundException;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.AuditEvent;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * Template-method base servlet for authenticated portal views. Handles session lookup,
 * exception-to-HTTP-status mapping, async audit logging, and HTML framing.
 */
@Slf4j
public abstract class PortalServlet extends HttpServlet {

    public static final String SESSION_USER = "portalUser";

    private final transient AuditLogger auditLogger;

    protected PortalServlet(AuditLogger auditLogger) {
        this.auditLogger = auditLogger;
    }

    protected abstract String title();

    protected abstract String render(HttpServletRequest request, PortalUser user) throws EventXpressException;

    @Override
    protected final void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        PortalUser user = currentUser(request);
        if (user == null) {
            response.sendRedirect(request.getContextPath() + "/portal/login");
            return;
        }
        try {
            String body = render(request, user);
            auditLogger.record(new AuditEvent(user.id(), "VIEW", pathWithQuery(request), request.getRemoteAddr(), LocalDateTime.now()));
            Html.send(request, response, HttpServletResponse.SC_OK, title(), user, body);
        } catch (IllegalArgumentException e) {
            Html.send(request, response, HttpServletResponse.SC_BAD_REQUEST, "Bad request", user, errorBody(request, e.getMessage()));
        } catch (EventNotFoundException e) {
            Html.send(request, response, HttpServletResponse.SC_NOT_FOUND, "Not found", user, errorBody(request, e.getMessage()));
        } catch (EventXpressException e) {
            log.error("Portal page {} failed", request.getServletPath(), e);
            Html.send(request, response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Error", user,
                    errorBody(request, "We couldn't load this page. Please try again."));
        }
    }

    static PortalUser currentUser(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        return session == null ? null : (PortalUser) session.getAttribute(SESSION_USER);
    }

    protected static long requiredLong(HttpServletRequest request, String name) {
        String value = request.getParameter(name);
        if (value == null || value.isBlank()) throw new IllegalArgumentException("Missing parameter: " + name);
        try {
            return Long.parseLong(value.trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Parameter " + name + " must be a number.");
        }
    }

    private static String errorBody(HttpServletRequest request, String message) {
        return "<div class=\"card\"><div class=\"error\">" + Html.esc(message) + "</div>"
                + "<a class=\"btn\" href=\"" + request.getContextPath() + "/portal/events\">Back to events</a></div>";
    }

    private static String pathWithQuery(HttpServletRequest request) {
        String query = request.getQueryString();
        return request.getServletPath() + (query == null ? "" : "?" + query);
    }
}
