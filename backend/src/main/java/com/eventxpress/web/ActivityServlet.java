package com.eventxpress.web;

import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.AuditEvent;
import com.eventxpress.jdbc.AuditLogDao;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

/**
 * Displays the user's portal activity persisted by {@link AuditLogger} in JDBC batches.
 */
public class ActivityServlet extends PortalServlet {

    private final transient AuditLogger auditLogger;
    private final transient AuditLogDao auditLogDao;

    public ActivityServlet(AuditLogger auditLogger, AuditLogDao auditLogDao) {
        super(auditLogger);
        this.auditLogger = auditLogger;
        this.auditLogDao = auditLogDao;
    }

    @Override
    protected String title() {
        return "Portal Activity Log";
    }

    @Override
    protected String render(HttpServletRequest request, PortalUser user) throws EventXpressException {
        try {
            auditLogger.flush(2_000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        List<AuditEvent> events = auditLogDao.findRecentByUser(user.id(), 30);
        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"card\"><h2 style=\"margin-top:0\">Portal Activity Log</h2>");
        sb.append("<p style=\"color:#475569\">Written asynchronously by the producer-consumer background thread using batched JDBC transactions.</p>");
        sb.append("<table><thead><tr><th>Action</th><th>Detail</th><th>IP Address</th><th>Timestamp</th></tr></thead><tbody>");
        for (AuditEvent event : events) {
            sb.append("<tr><td><span class=\"badge\">").append(Html.esc(event.action())).append("</span></td>");
            sb.append("<td>").append(Html.esc(event.detail())).append("</td>");
            sb.append("<td>").append(Html.esc(event.ipAddress())).append("</td>");
            sb.append("<td>").append(Html.esc(Html.date(event.createdAt()))).append("</td></tr>");
        }
        sb.append("</tbody></table></div>");
        return sb.toString();
    }
}
