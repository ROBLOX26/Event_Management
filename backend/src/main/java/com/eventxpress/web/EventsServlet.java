package com.eventxpress.web;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

/**
 * Lists published events via {@link EventDao} (raw JDBC) and demonstrates polymorphic pricing &amp; highlights.
 */
public class EventsServlet extends PortalServlet {

    private final transient EventDao eventDao;

    public EventsServlet(EventDao eventDao, AuditLogger auditLogger) {
        super(auditLogger);
        this.eventDao = eventDao;
    }

    @Override
    protected String title() {
        return "Published Events";
    }

    @Override
    protected String render(HttpServletRequest request, PortalUser user) throws EventXpressException {
        List<BookableEvent> events = eventDao.findAllPublished();
        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"card\"><h2 style=\"margin-top:0\">Welcome, ").append(Html.esc(user.fullName())).append("</h2>");
        sb.append("<p style=\"color:#475569\">Upcoming published events loaded directly via JDBC and mapped to polymorphic <code>BookableEvent</code> subclasses.</p>");
        sb.append("<table><thead><tr><th>Code</th><th>Event</th><th>Format</th><th>Venue &amp; Date</th><th>Seats Left</th><th>Base Price</th><th>2-Seat Quote</th><th></th></tr></thead><tbody>");
        for (BookableEvent ev : events) {
            sb.append("<tr>");
            sb.append("<td><code>").append(Html.esc(ev.getEventCode())).append("</code></td>");
            sb.append("<td><strong>").append(Html.esc(ev.getTitle())).append("</strong><br><small style=\"color:#64748b\">")
                    .append(Html.esc(ev.highlights())).append("</small></td>");
            sb.append("<td><span class=\"badge\">").append(Html.esc(ev.formatName())).append("</span></td>");
            sb.append("<td>").append(Html.esc(ev.getVenueName())).append("<br><small>")
                    .append(Html.esc(Html.date(ev.getStartTime()))).append("</small></td>");
            sb.append("<td>").append(ev.getAvailableSeats()).append(" / ").append(ev.getTotalSeats()).append("</td>");
            sb.append("<td>").append(Html.esc(Html.money(ev.getBasePrice()))).append("</td>");
            sb.append("<td><strong>").append(Html.esc(Html.money(ev.calculateTotal(2)))).append("</strong></td>");
            sb.append("<td><a class=\"btn\" href=\"").append(request.getContextPath())
                    .append("/portal/bookings?eventId=").append(ev.getId()).append("\">My Bookings</a></td>");
            sb.append("</tr>");
        }
        sb.append("</tbody></table></div>");
        return sb.toString();
    }
}
