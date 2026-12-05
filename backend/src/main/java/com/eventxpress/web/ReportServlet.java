package com.eventxpress.web;

import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.BookingRecord;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.service.AuditLogger;
import com.eventxpress.service.EventReportService;
import jakarta.servlet.http.HttpServletRequest;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Renders the 30-day multi-threaded EventXpress summary computed by {@link EventReportService}.
 */
public class ReportServlet extends PortalServlet {

    private final transient EventReportService reportService;

    public ReportServlet(EventReportService reportService, AuditLogger auditLogger) {
        super(auditLogger);
        this.reportService = reportService;
    }

    @Override
    protected String title() {
        return "30-Day Event Report";
    }

    @Override
    protected String render(HttpServletRequest request, PortalUser user) throws EventXpressException {
        EventReportService.Report report = reportService.build(user.id());
        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"card\"><h2 style=\"margin-top:0\">30-Day Event &amp; Booking Report</h2>");
        sb.append("<p>Total seats booked: <strong>").append(report.totalSeatsBooked())
                .append("</strong> • Confirmed spend: <strong>").append(Html.esc(Html.money(report.totalConfirmedSpend())))
                .append("</strong></p>");

        sb.append("<h3>Spend by Event Category</h3><table><thead><tr><th>Category</th><th>Spend</th></tr></thead><tbody>");
        if (report.spendByCategory().isEmpty()) {
            sb.append("<tr><td colspan=\"2\">No confirmed bookings in the last 30 days.</td></tr>");
        } else {
            for (Map.Entry<Event.EventCategory, BigDecimal> entry : report.spendByCategory().entrySet()) {
                sb.append("<tr><td>").append(Html.esc(entry.getKey().name())).append("</td><td>")
                        .append(Html.esc(Html.money(entry.getValue()))).append("</td></tr>");
            }
        }
        sb.append("</tbody></table>");

        sb.append("<h3 style=\"margin-top:20px\">Spend by Payment Channel</h3><table><thead><tr><th>Channel</th><th>Spend</th></tr></thead><tbody>");
        if (report.spendByChannel().isEmpty()) {
            sb.append("<tr><td colspan=\"2\">No payments recorded in the last 30 days.</td></tr>");
        } else {
            for (Map.Entry<Booking.PaymentChannel, BigDecimal> entry : report.spendByChannel().entrySet()) {
                sb.append("<tr><td>").append(Html.esc(entry.getKey().name())).append("</td><td>")
                        .append(Html.esc(Html.money(entry.getValue()))).append("</td></tr>");
            }
        }
        sb.append("</tbody></table>");

        sb.append("<h3 style=\"margin-top:20px\">Top Bookings (Min-Heap Rankings)</h3><table><thead><tr><th>Reference</th><th>Event</th><th>Seats</th><th>Amount</th></tr></thead><tbody>");
        for (BookingRecord b : report.largestBookings()) {
            sb.append("<tr><td><code>").append(Html.esc(b.bookingReference())).append("</code></td><td>")
                    .append(Html.esc(b.eventTitle())).append("</td><td>").append(b.seatCount())
                    .append("</td><td>").append(Html.esc(Html.money(b.totalAmount()))).append("</td></tr>");
        }
        sb.append("</tbody></table>");

        sb.append("<p style=\"margin-top:16px;font-size:12px;color:#64748b\">Computed concurrently in ")
                .append(report.elapsedMillis()).append(" ms using worker threads: ")
                .append(Html.esc(String.join(", ", report.workerThreads()))).append("</p></div>");
        return sb.toString();
    }
}
