package com.eventxpress.web;

import com.eventxpress.exception.ApiException;
import com.eventxpress.jdbc.AuditEvent;
import com.eventxpress.model.User;
import com.eventxpress.service.AuditLogger;
import com.eventxpress.service.AuthService;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * Attendee sign-in servlet ({@code /portal/login}) using {@link HttpSession} with session-fixation protection.
 */
public class LoginServlet extends HttpServlet {

    private final transient AuthService authService;
    private final transient AuditLogger auditLogger;

    public LoginServlet(AuthService authService, AuditLogger auditLogger) {
        this.authService = authService;
        this.auditLogger = auditLogger;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        if (PortalServlet.currentUser(req) != null) {
            res.sendRedirect(req.getContextPath() + "/portal/events");
            return;
        }
        Html.send(req, res, HttpServletResponse.SC_OK, "Sign in", null, formHtml(req, null, ""));
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String username = req.getParameter("username");
        String password = req.getParameter("password");
        try {
            User user = authService.authenticateForPortal(username, password);
            if (user.getRole() != User.Role.ATTENDEE) {
                Html.send(req, res, HttpServletResponse.SC_FORBIDDEN, "Attendee portal only", null,
                        formHtml(req, "The Servlet Portal is for attendees only. Use the React Admin Console for staff accounts.", username));
                return;
            }
            HttpSession session = req.getSession(true);
            req.changeSessionId();
            session.setMaxInactiveInterval(15 * 60);
            session.setAttribute(PortalServlet.SESSION_USER,
                    new PortalUser(user.getId(), user.getFullName(), user.getEmail(), user.getRole()));
            auditLogger.record(new AuditEvent(user.getId(), "LOGIN", "Servlet portal sign in", req.getRemoteAddr(), LocalDateTime.now()));
            res.sendRedirect(req.getContextPath() + "/portal/events");
        } catch (ApiException e) {
            Html.send(req, res, e.getStatus().value(), "Sign in", null, formHtml(req, e.getMessage(), username));
        }
    }

    private static String formHtml(HttpServletRequest req, String error, String emailValue) {
        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"card\" style=\"max-width:440px;margin:32px auto\">");
        sb.append("<h2 style=\"margin-top:0\">Sign in to EventXpress Portal</h2>");
        sb.append("<p style=\"color:#475569;font-size:14px\">Attendee Servlet &amp; JDBC portal. Demo: <code>aarav.s@example.com</code> / <code>Attendee@123</code></p>");
        if (error != null) {
            sb.append("<div class=\"error\">").append(Html.esc(error)).append("</div>");
        }
        sb.append("<form method=\"post\" action=\"").append(req.getContextPath()).append("/portal/login\">");
        sb.append("<label style=\"display:block;margin-bottom:6px;font-size:14px;font-weight:600\">Email</label>");
        sb.append("<input type=\"email\" name=\"username\" required value=\"").append(Html.esc(emailValue == null ? "" : emailValue)).append("\" style=\"margin-bottom:14px\">");
        sb.append("<label style=\"display:block;margin-bottom:6px;font-size:14px;font-weight:600\">Password</label>");
        sb.append("<input type=\"password\" name=\"password\" required style=\"margin-bottom:18px\">");
        sb.append("<button type=\"submit\" style=\"width:100%\">Sign in</button>");
        sb.append("</form></div>");
        return sb.toString();
    }
}
