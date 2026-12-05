package com.eventxpress.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Lightweight HTML renderer for the Servlet Portal with strict XSS output encoding via {@link #esc(String)}.
 */
public final class Html {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
    private static final Locale INDIA = new Locale("en", "IN");

    private Html() {
    }

    public static String esc(String raw) {
        if (raw == null) return "";
        StringBuilder sb = new StringBuilder(raw.length());
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            switch (c) {
                case '&' -> sb.append("&amp;");
                case '<' -> sb.append("&lt;");
                case '>' -> sb.append("&gt;");
                case '"' -> sb.append("&quot;");
                case '\'' -> sb.append("&#39;");
                default -> sb.append(c);
            }
        }
        return sb.toString();
    }

    public static String money(BigDecimal amount) {
        NumberFormat fmt = NumberFormat.getCurrencyInstance(INDIA);
        return fmt.format(amount == null ? BigDecimal.ZERO : amount);
    }

    public static String date(LocalDateTime dt) {
        return dt == null ? "—" : dt.format(DATE_FMT);
    }

    public static void send(HttpServletRequest req, HttpServletResponse res, int status, String title,
                            PortalUser user, String body) throws IOException {
        res.setStatus(status);
        res.setContentType("text/html; charset=UTF-8");
        AtomicInteger sessions = (AtomicInteger) req.getServletContext().getAttribute(PortalLifecycleListener.ACTIVE_SESSIONS_ATTR);
        int activeCount = sessions == null ? 0 : sessions.get();

        String ctx = req.getContextPath();
        PrintWriter out = res.getWriter();
        out.println("<!doctype html><html lang=\"en\"><head><meta charset=\"UTF-8\">");
        out.println("<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">");
        out.println("<title>" + esc(title) + " — EventXpress Portal</title>");
        out.println("<style>");
        out.println("body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f8fafc;color:#0f172a;margin:0}");
        out.println("header{background:#0f172a;color:#fff;padding:14px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}");
        out.println("header a{color:#cbd5e1;text-decoration:none;margin-right:16px;font-size:14px} header a:hover{color:#fff}");
        out.println(".brand{font-weight:700;font-size:18px;color:#38bdf8;margin-right:24px}");
        out.println("main{max-width:1040px;margin:28px auto;padding:0 20px}");
        out.println(".card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:20px;margin-bottom:20px;box-shadow:0 1px 2px rgba(0,0,0,.04)}");
        out.println("table{width:100%;border-collapse:collapse;font-size:14px} th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #e2e8f0}");
        out.println("th{background:#f1f5f9;font-weight:600;color:#334155}");
        out.println(".badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#e0f2fe;color:#0369a1}");
        out.println(".error{background:#fee2e2;color:#991b1b;padding:12px 14px;border-radius:8px;margin-bottom:12px}");
        out.println("button,.btn{background:#0284c7;color:#fff;border:none;border-radius:7px;padding:8px 14px;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}");
        out.println("input{padding:9px 12px;border:1px solid #cbd5e1;border-radius:7px;font-size:14px;width:100%;box-sizing:border-box}");
        out.println("footer{max-width:1040px;margin:0 auto 32px;padding:0 20px;font-size:12px;color:#64748b;display:flex;justify-content:space-between}");
        out.println("</style></head><body>");
        out.println("<header><div style=\"display:flex;align-items:center;flex-wrap:wrap\">");
        out.println("<span class=\"brand\">EventXpress Portal</span>");
        if (user != null) {
            out.println("<a href=\"" + ctx + "/portal/events\">Events</a>");
            out.println("<a href=\"" + ctx + "/portal/report\">30-Day Report</a>");
            out.println("<a href=\"" + ctx + "/portal/activity\">Activity Log</a>");
        }
        out.println("</div>");
        if (user != null) {
            out.println("<div style=\"display:flex;align-items:center;gap:12px;font-size:14px\">");
            out.println("<span>" + esc(user.fullName()) + "</span>");
            out.println("<form method=\"post\" action=\"" + ctx + "/portal/logout\" style=\"margin:0\"><button type=\"submit\">Sign out</button></form>");
            out.println("</div>");
        }
        out.println("</header><main>");
        out.println(body);
        out.println("</main><footer><span>Servlet + Raw JDBC Portal (EventXpress)</span>");
        out.println("<span>Active portal sessions: " + activeCount + "</span></footer></body></html>");
    }
}
