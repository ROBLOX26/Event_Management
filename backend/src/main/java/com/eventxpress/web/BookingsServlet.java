package com.eventxpress.web;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.exception.EventNotFoundException;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.BookingDao;
import com.eventxpress.jdbc.BookingRecord;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

/**
 * Shows the signed-in attendee's bookings for a given {@code eventId} using raw JDBC.
 */
public class BookingsServlet extends PortalServlet {

    private final transient EventDao eventDao;
    private final transient BookingDao bookingDao;

    public BookingsServlet(EventDao eventDao, BookingDao bookingDao, AuditLogger auditLogger) {
        super(auditLogger);
        this.eventDao = eventDao;
        this.bookingDao = bookingDao;
    }

    @Override
    protected String title() {
        return "Event Bookings";
    }

    @Override
    protected String render(HttpServletRequest request, PortalUser user) throws EventXpressException {
        long eventId = requiredLong(request, "eventId");
        BookableEvent event = eventDao.findPublishedById(eventId)
                .orElseThrow(() -> new EventNotFoundException(eventId));
        List<BookingRecord> bookings = bookingDao.findByEventForUser(eventId, user.id(), 25);

        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"card\"><h2 style=\"margin-top:0\">My Bookings — ")
                .append(Html.esc(event.getTitle())).append("</h2>");
        sb.append("<p style=\"color:#475569\"><strong>").append(Html.esc(event.formatName()))
                .append("</strong> • ").append(Html.esc(event.getEventCode()))
                .append(" • ").append(event.getAvailableSeats()).append(" seats remaining</p>");
        if (bookings.isEmpty()) {
            sb.append("<p>You have no bookings for this event yet. Use the React app to reserve seats.</p>");
        } else {
            sb.append("<table><thead><tr><th>Reference</th><th>Seats</th><th>Total Paid</th><th>Channel</th><th>Status</th><th>Booked On</th></tr></thead><tbody>");
            for (BookingRecord b : bookings) {
                sb.append("<tr>");
                sb.append("<td><code>").append(Html.esc(b.bookingReference())).append("</code></td>");
                sb.append("<td>").append(b.seatCount()).append("</td>");
                sb.append("<td>").append(Html.esc(Html.money(b.totalAmount()))).append("</td>");
                sb.append("<td>").append(Html.esc(b.paymentChannel().name())).append("</td>");
                sb.append("<td><span class=\"badge\">").append(Html.esc(b.status().name())).append("</span></td>");
                sb.append("<td>").append(Html.esc(Html.date(b.createdAt()))).append("</td>");
                sb.append("</tr>");
            }
            sb.append("</tbody></table>");
        }
        sb.append("<p style=\"margin-top:16px\"><a class=\"btn\" href=\"").append(request.getContextPath())
                .append("/portal/events\">Back to events</a></p></div>");
        return sb.toString();
    }
}
