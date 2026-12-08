package com.eventxpress.web;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.service.AuditLogger;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

/**
 * Lists published events via {@link EventDao} (raw JDBC) in a Ventixe-styled dashboard grid
 * and demonstrates polymorphic pricing &amp; highlights.
 */
public class EventsServlet extends PortalServlet {

    private final transient EventDao eventDao;

    public EventsServlet(EventDao eventDao, AuditLogger auditLogger) {
        super(auditLogger);
        this.eventDao = eventDao;
    }

    @Override
    protected String title() {
        return "Events";
    }

    private static String gradientFor(BookableEvent ev) {
        return switch (ev.category()) {
            case CONFERENCE -> "linear-gradient(135deg,#EAE4FF,#D8C8FA,#F5D0FE)";
            case WORKSHOP -> "linear-gradient(135deg,#FDF2F8,#FBCFE8,#E9D5FF)";
            case CONCERT -> "linear-gradient(135deg,#1E1B5E,#4338CA,#EC4899)";
            case HACKATHON -> "linear-gradient(135deg,#3B0764,#9333EA,#F472B6)";
        };
    }

    private static boolean darkBanner(BookableEvent ev) {
        return ev.category().name().equals("CONCERT") || ev.category().name().equals("HACKATHON");
    }

    @Override
    protected String render(HttpServletRequest request, PortalUser user) throws EventXpressException {
        List<BookableEvent> events = eventDao.findAllPublished();
        String ctx = request.getContextPath();

        StringBuilder sb = new StringBuilder();
        sb.append("<div class=\"vx-toolbar\">");
        sb.append("<div class=\"vx-tabs\">");
        sb.append("<button type=\"button\" class=\"vx-tab active\" data-filter=\"ALL\">Active (").append(events.size()).append(")</button>");
        sb.append("<span style=\"display:inline-flex;align-items:center;padding:0 10px;font-size:12px;color:#8A8FA8\">Welcome, ")
                .append(Html.esc(user.fullName())).append("</span>");
        sb.append("</div>");

        sb.append("<div class=\"vx-filters\">");
        sb.append("<input id=\"vxSearch\" type=\"search\" placeholder=\"Search event, venue, code...\" aria-label=\"Search events\">");
        sb.append("<select id=\"vxCategory\" aria-label=\"Filter by category\">");
        sb.append("<option value=\"ALL\">All Category</option>");
        sb.append("<option value=\"CONFERENCE\">Conference</option>");
        sb.append("<option value=\"WORKSHOP\">Workshop</option>");
        sb.append("<option value=\"CONCERT\">Concert</option>");
        sb.append("<option value=\"HACKATHON\">Hackathon</option>");
        sb.append("</select>");
        sb.append("<button type=\"button\" id=\"vxGridBtn\" class=\"vx-tab active\" style=\"padding:8px 14px\">Grid</button>");
        sb.append("<button type=\"button\" id=\"vxListBtn\" class=\"vx-tab\" style=\"padding:8px 14px\">List</button>");
        sb.append("</div></div>");

        sb.append("<div id=\"vxEventsGrid\" class=\"vx-grid\">");
        for (BookableEvent ev : events) {
            int total = Math.max(1, ev.getTotalSeats());
            int sold = Math.max(0, total - ev.getAvailableSeats());
            int pct = Math.min(100, (int) Math.round((sold * 100.0) / total));
            boolean isDark = darkBanner(ev);

            sb.append("<article class=\"ev-card\" data-cat=\"").append(Html.esc(ev.category().name()))
                    .append("\" data-text=\"").append(Html.esc((ev.getTitle() + " " + ev.getVenueName() + " " + ev.getEventCode()).toLowerCase()))
                    .append("\">");
            sb.append("<div>");
            sb.append("<div class=\"ev-media\" style=\"background:").append(gradientFor(ev)).append("\">");
            sb.append("<span class=\"ev-chip\">").append(Html.esc(ev.formatName())).append("</span>");
            sb.append("<span class=\"ev-chip\"><span class=\"ev-dot\"></span>Active</span>");
            if (isDark) {
                sb.append("<span style=\"position:absolute;bottom:10px;left:12px;font-family:monospace;font-size:11px;font-weight:700;color:rgba(255,255,255,.88)\">")
                        .append(Html.esc(ev.getEventCode())).append("</span>");
            } else {
                sb.append("<span style=\"position:absolute;bottom:10px;left:12px;font-family:monospace;font-size:11px;font-weight:700;color:rgba(27,27,58,.68)\">")
                        .append(Html.esc(ev.getEventCode())).append("</span>");
            }
            sb.append("</div>");

            sb.append("<div class=\"ev-body\">");
            sb.append("<div class=\"ev-date\">").append(Html.esc(Html.date(ev.getStartTime()))).append("</div>");
            sb.append("<h2 class=\"ev-title\">").append(Html.esc(ev.getTitle())).append("</h2>");
            sb.append("<div class=\"ev-loc\">").append(Html.esc(ev.getVenueName())).append(" &bull; ")
                    .append(ev.getAvailableSeats()).append(" / ").append(ev.getTotalSeats()).append(" seats left</div>");
            sb.append("<div style=\"margin-top:6px;font-size:11px;color:#7C3AED\">")
                    .append(Html.esc(ev.highlights())).append("</div>");
            sb.append("</div></div>");

            sb.append("<div class=\"ev-foot\">");
            sb.append("<div class=\"ev-bar-row\">");
            sb.append("<div class=\"ev-track\"><div class=\"ev-fill\" style=\"width:").append(pct).append("%\"></div></div>");
            sb.append("<span style=\"font-size:11.5px;font-weight:700\">").append(pct).append("%</span>");
            sb.append("<span class=\"ev-price\">").append(Html.esc(Html.money(ev.getBasePrice()))).append("</span>");
            sb.append("</div>");
            sb.append("<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px\">");
            sb.append("<span style=\"font-size:11px;color:#8A8FA8\">2-seat: <strong>")
                    .append(Html.esc(Html.money(ev.calculateTotal(2)))).append("</strong></span>");
            sb.append("<a class=\"btn\" style=\"padding:6px 12px;font-size:11.5px\" href=\"")
                    .append(ctx).append("/portal/bookings?eventId=").append(ev.getId()).append("\">My Bookings</a>");
            sb.append("</div></div></article>");
        }
        sb.append("</div>");

        sb.append("<script>");
        sb.append("(function(){");
        sb.append("var s=document.getElementById('vxSearch'),c=document.getElementById('vxCategory'),g=document.getElementById('vxEventsGrid');");
        sb.append("var gb=document.getElementById('vxGridBtn'),lb=document.getElementById('vxListBtn');");
        sb.append("function filter(){var q=(s.value||'').toLowerCase(),cat=c.value;");
        sb.append("g.querySelectorAll('.ev-card').forEach(function(el){");
        sb.append("var ok=(cat==='ALL'||el.dataset.cat===cat)&&(!q||el.dataset.text.indexOf(q)!==-1);");
        sb.append("el.style.display=ok?'':'none';});}");
        sb.append("s.addEventListener('input',filter);c.addEventListener('change',filter);");
        sb.append("gb.addEventListener('click',function(){g.classList.remove('list');gb.classList.add('active');lb.classList.remove('active');});");
        sb.append("lb.addEventListener('click',function(){g.classList.add('list');lb.classList.add('active');gb.classList.remove('active');});");
        sb.append("})();");
        sb.append("</script>");
        return sb.toString();
    }
}
