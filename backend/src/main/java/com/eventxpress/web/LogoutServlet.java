package com.eventxpress.web;

import com.eventxpress.jdbc.AuditEvent;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * Ends the active {@link HttpSession} and redirects to {@code /portal/login}.
 */
public class LogoutServlet extends HttpServlet {

    private final transient AuditLogger auditLogger;

    public LogoutServlet(AuditLogger auditLogger) {
        this.auditLogger = auditLogger;
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException {
        HttpSession session = req.getSession(false);
        if (session != null) {
            PortalUser user = (PortalUser) session.getAttribute(PortalServlet.SESSION_USER);
            if (user != null) {
                auditLogger.record(new AuditEvent(user.id(), "LOGOUT", "Signed out", req.getRemoteAddr(), LocalDateTime.now()));
            }
            session.invalidate();
        }
        res.sendRedirect(req.getContextPath() + "/portal/login");
    }
}
