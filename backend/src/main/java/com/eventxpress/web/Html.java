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
 * Lightweight HTML renderer for the pure-Java Servlet Portal with strict XSS output encoding via {@link #esc(String)}.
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

    private static String initials(String fullName) {
        if (fullName == null || fullName.isBlank()) return "EX";
        String[] parts = fullName.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(2, parts.length); i++) {
            if (!parts[i].isEmpty()) {
                sb.append(Character.toUpperCase(parts[i].charAt(0)));
            }
        }
        return sb.length() == 0 ? "EX" : sb.toString();
    }

    public static void send(HttpServletRequest req, HttpServletResponse res, int status, String title,
                            PortalUser user, String body) throws IOException {
        res.setStatus(status);
        res.setContentType("text/html; charset=UTF-8");
        AtomicInteger sessions = (AtomicInteger) req.getServletContext().getAttribute(PortalLifecycleListener.ACTIVE_SESSIONS_ATTR);
        int activeCount = sessions == null ? 0 : sessions.get();

        String ctx = req.getContextPath();
        String uri = req.getRequestURI() == null ? "" : req.getRequestURI();
        PrintWriter out = res.getWriter();

        out.println("<!doctype html><html lang=\"en\"><head><meta charset=\"UTF-8\">");
        out.println("<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">");
        out.println("<title>" + esc(title) + " — EventXpress Portal</title>");
        out.println("<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">");
        out.println("<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>");
        out.println("<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">");
        out.println("<style>");
        out.println(":root{--bg-page:#F4F0FF;--bg-shell:#FFFFFF;--bg-sidebar:#F2EFFC;--accent-pink:#E255F2;--accent-pink-dark:#CD3CE0;--accent-navy:#262B5C;--text-dark:#1B1B3A;--text-body:#4E5273;--text-muted:#8A8FA8;--border:#ECEAF6}");
        out.println("*{box-sizing:border-box}");
        out.println("body{font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg-page);color:var(--text-dark);margin:0;-webkit-font-smoothing:antialiased}");
        out.println("a{color:inherit;text-decoration:none}");
        out.println(".vx-frame{padding:18px;min-height:100vh;display:flex;justify-content:center;align-items:stretch}");
        out.println(".vx-shell{width:100%;max-width:1440px;background:var(--bg-shell);border-radius:24px;box-shadow:0 20px 60px rgba(38,43,92,.08);padding:16px;display:flex;gap:20px;min-height:calc(100vh - 36px)}");
        out.println(".vx-sidebar{width:205px;flex-shrink:0;background:var(--bg-sidebar);border-radius:18px;padding:20px 12px 16px;display:flex;flex-direction:column;justify-content:space-between}");
        out.println(".vx-brand{display:flex;align-items:center;gap:9px;padding:0 8px 22px;font-weight:800;font-size:17px;letter-spacing:-.02em;color:var(--text-dark)}");
        out.println(".vx-nav{display:flex;flex-direction:column;gap:4px}");
        out.println(".vx-nav a{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;font-size:13px;font-weight:500;color:var(--text-body);transition:.16s}");
        out.println(".vx-nav a:hover{background:rgba(255,255,255,.72);color:var(--text-dark)}");
        out.println(".vx-nav a.active{background:rgba(255,255,255,.85);color:var(--accent-pink);font-weight:700}");
        out.println(".vx-nav a.active::before{content:'';position:absolute;left:-12px;top:7px;bottom:7px;width:3.5px;border-radius:0 4px 4px 0;background:var(--accent-pink)}");
        out.println(".vx-promo{background:#fff;border-radius:16px;padding:14px 12px;text-align:center;box-shadow:0 6px 18px rgba(38,43,92,.05);margin-bottom:10px}");
        out.println(".vx-promo p{font-size:10.5px;line-height:1.45;color:var(--text-muted);margin:6px 0 10px}");
        out.println(".vx-promo .pill{display:block;width:100%;border-radius:999px;background:linear-gradient(90deg,#EB5EF7,#D946EF);color:#fff;font-size:11px;font-weight:700;padding:8px 10px}");
        out.println(".vx-signout{width:100%;border:none;border-radius:12px;background:#E6E3F3;color:var(--text-body);font-size:12px;font-weight:700;padding:10px;cursor:pointer}");
        out.println(".vx-signout:hover{background:#DCD7EE;color:var(--text-dark)}");
        out.println(".vx-main{flex:1;min-width:0;display:flex;flex-direction:column}");
        out.println(".vx-topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:6px 4px 18px;flex-wrap:wrap}");
        out.println(".vx-crumb{font-size:11px;font-weight:600;color:var(--text-muted);margin-bottom:2px}.vx-crumb span{color:var(--accent-pink)}");
        out.println(".vx-title{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em;color:var(--text-dark)}");
        out.println(".vx-top-right{display:flex;align-items:center;gap:10px}");
        out.println(".vx-navy-btn{width:36px;height:36px;border-radius:50%;background:var(--accent-navy);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:14px;position:relative}");
        out.println(".vx-navy-dot{position:absolute;top:7px;right:8px;width:7px;height:7px;border-radius:50%;background:var(--accent-pink);border:1.5px solid var(--accent-navy)}");
        out.println(".vx-user{display:flex;align-items:center;gap:10px;padding-left:4px}");
        out.println(".vx-avatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#262B5C,#9333EA);color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}");
        out.println(".vx-content{flex:1;background:#FBFBFF;border:1px solid var(--border);border-radius:20px;padding:18px}");
        out.println(".card{background:#fff;border:1px solid var(--border);border-radius:16px;padding:20px;margin-bottom:18px;box-shadow:0 4px 18px rgba(38,43,92,.04)}");
        out.println("table{width:100%;border-collapse:collapse;font-size:13px} th,td{text-align:left;padding:11px 12px;border-bottom:1px solid #F1EFF9}");
        out.println("th{background:#F6F5FB;font-weight:700;color:var(--text-body);font-size:12px}");
        out.println(".badge{display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:#FBE9FD;color:#B824CA}");
        out.println(".error{background:#fee2e2;color:#991b1b;padding:12px 14px;border-radius:12px;margin-bottom:14px;font-size:13px;font-weight:600}");
        out.println("button,.btn{background:linear-gradient(90deg,#EB5EF7,#D946EF);color:#fff;border:none;border-radius:999px;padding:9px 16px;font-size:12.5px;font-weight:700;cursor:pointer;display:inline-block;transition:.16s}");
        out.println("button:hover,.btn:hover{opacity:.93}");
        out.println("input,select{padding:10px 14px;border:1px solid var(--border);background:#F6F5FB;border-radius:12px;font-size:13px;width:100%;color:var(--text-dark);outline:none}");
        out.println("input:focus,select:focus{border-color:var(--accent-pink);background:#fff}");
        out.println(".vx-footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:14px 4px 2px;font-size:11.5px;color:var(--text-muted)}");
        out.println(".vx-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}");
        out.println(".vx-tabs{display:flex;flex-wrap:wrap;gap:8px}.vx-tab{border:none;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:700;background:#F3F2FA;color:var(--text-body);cursor:pointer}");
        out.println(".vx-tab.active{background:var(--accent-pink);color:#fff;box-shadow:0 6px 16px rgba(226,85,242,.26)}");
        out.println(".vx-filters{display:flex;flex-wrap:wrap;align-items:center;gap:8px}");
        out.println(".vx-filters input{width:220px;border-radius:999px;background:#fff;padding:8px 14px;font-size:12px}");
        out.println(".vx-filters select{width:auto;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:600}");
        out.println(".vx-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}");
        out.println(".vx-grid.list{grid-template-columns:1fr}.vx-grid.list .ev-card{flex-direction:row;align-items:center;gap:16px}.vx-grid.list .ev-media{width:170px;height:104px;flex-shrink:0}.vx-grid.list .ev-body{flex:1}.vx-grid.list .ev-foot{width:250px;margin-top:0;flex-shrink:0}");
        out.println(".ev-card{background:#fff;border:1px solid var(--border);border-radius:16px;padding:12px;box-shadow:0 4px 18px rgba(38,43,92,.04);display:flex;flex-direction:column;justify-content:space-between;transition:.2s}");
        out.println(".ev-card:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(226,85,242,.13);border-color:#EBC9F2}");
        out.println(".ev-media{position:relative;height:150px;border-radius:14px;overflow:hidden;padding:10px;display:flex;align-items:flex-start;justify-content:space-between}");
        out.println(".ev-chip{background:rgba(255,255,255,.92);padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:700;color:var(--text-dark);display:inline-flex;align-items:center;gap:5px}");
        out.println(".ev-dot{width:6px;height:6px;border-radius:50%;background:var(--accent-pink)}");
        out.println(".ev-body{padding:12px 2px 6px}.ev-date{font-size:11px;color:var(--text-muted);font-weight:500}");
        out.println(".ev-title{margin:4px 0 4px;font-size:14px;font-weight:700;color:var(--text-dark)}");
        out.println(".ev-loc{font-size:11.5px;color:var(--text-muted)}");
        out.println(".ev-foot{margin-top:12px;padding-top:10px;border-top:1px solid #F3F2FA}");
        out.println(".ev-bar-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}");
        out.println(".ev-track{flex:1;height:6px;border-radius:999px;background:#F0EFF8;overflow:hidden}.ev-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#EA54F4,#C056F7);transform-origin:left center;animation:vxGrow .75s cubic-bezier(.22,1,.36,1) both}");
        out.println(".ev-price{font-size:15px;font-weight:800;color:var(--accent-pink)}");
        out.println("@keyframes vxUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}");
        out.println("@keyframes vxPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(226,85,242,.55)}50%{transform:scale(1.15);box-shadow:0 0 0 5px rgba(226,85,242,0)}}");
        out.println("@keyframes vxGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}");
        out.println(".vx-content,.card{animation:vxUp .38s cubic-bezier(.22,1,.36,1) both}");
        out.println(".ev-card{animation:vxUp .42s cubic-bezier(.22,1,.36,1) both}");
        out.println(".ev-card:nth-child(2){animation-delay:.05s}.ev-card:nth-child(3){animation-delay:.1s}.ev-card:nth-child(4){animation-delay:.15s}.ev-card:nth-child(5){animation-delay:.2s}");
        out.println(".ev-dot,.vx-navy-dot{animation:vxPulse 2s ease-in-out infinite}");
        out.println("button:active,.btn:active{transform:scale(.97)}");
        out.println("tbody tr{transition:background .18s ease}tbody tr:hover{background:#FAF8FF}");
        out.println("@media(max-width:1120px){.vx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.vx-sidebar{width:180px}}");
        out.println("@media(max-width:768px){.vx-shell{flex-direction:column}.vx-sidebar{width:100%}.vx-grid,.vx-grid.list{grid-template-columns:1fr}.vx-grid.list .ev-card{flex-direction:column;align-items:stretch}.vx-grid.list .ev-media,.vx-grid.list .ev-foot{width:100%}}");
        out.println("</style></head><body>");

        if (user == null) {
            out.println("<div class=\"vx-frame\" style=\"align-items:center\">");
            out.println("<div style=\"width:100%;max-width:460px\">");
            out.println(body);
            out.println("<p style=\"text-align:center;font-size:11.5px;color:#8A8FA8;margin-top:14px\">Pure Java Servlet + JDBC Portal &bull; Active portal sessions: " + activeCount + "</p>");
            out.println("</div></div></body></html>");
            return;
        }

        out.println("<div class=\"vx-frame\"><div class=\"vx-shell\">");
        out.println("<aside class=\"vx-sidebar\"><div>");
        out.println("<div class=\"vx-brand\">");
        out.println("<svg width=\"26\" height=\"26\" viewBox=\"0 0 28 28\" fill=\"none\"><path d=\"M5 4L14 14L5 24H10.5L16.5 17L22.5 24H25L16 14L25 4H19.5L14 10.5L8.5 4H5Z\" fill=\"#E255F2\"/></svg>");
        out.println("<span>EventXpress</span></div>");
        out.println("<nav class=\"vx-nav\">");
        out.println("<a href=\"" + ctx + "/portal/events\" class=\"" + (uri.contains("/portal/events") ? "active" : "") + "\">Events</a>");
        out.println("<a href=\"" + ctx + "/portal/report\" class=\"" + (uri.contains("/portal/report") ? "active" : "") + "\">30-Day Report</a>");
        out.println("<a href=\"" + ctx + "/portal/activity\" class=\"" + (uri.contains("/portal/activity") ? "active" : "") + "\">Activity Log</a>");
        out.println("</nav></div>");

        out.println("<div><div class=\"vx-promo\"><div style=\"font-weight:800;font-size:12px;color:#1B1B3A\">Java Servlet Portal</div>");
        out.println("<p>Powered by Jakarta Servlets, raw JDBC DAOs &amp; polymorphic BookableEvent pricing.</p>");
        out.println("<a class=\"pill\" href=\"" + ctx + "/portal/report\">View 30-Day Report</a></div>");
        out.println("<form method=\"post\" action=\"" + ctx + "/portal/logout\" style=\"margin:0\"><button class=\"vx-signout\" type=\"submit\">Sign Out</button></form>");
        out.println("</div></aside>");

        out.println("<div class=\"vx-main\">");
        out.println("<header class=\"vx-topbar\"><div>");
        out.println("<div class=\"vx-crumb\"><span>Dashboard</span> / " + esc(title) + "</div>");
        out.println("<h1 class=\"vx-title\">" + esc(title) + "</h1></div>");
        out.println("<div class=\"vx-top-right\">");
        out.println("<a class=\"vx-navy-btn\" href=\"" + ctx + "/portal/activity\" title=\"Activity Log\">&#128276;<span class=\"vx-navy-dot\"></span></a>");
        out.println("<a class=\"vx-navy-btn\" href=\"" + ctx + "/portal/report\" title=\"30-Day Report\">&#9881;</a>");
        out.println("<div class=\"vx-user\"><div class=\"vx-avatar\">" + esc(initials(user.fullName())) + "</div>");
        out.println("<div><div style=\"font-size:12.5px;font-weight:700\">" + esc(user.fullName()) + "</div>");
        out.println("<div style=\"font-size:11px;color:#8A8FA8\">" + esc(user.role().name()) + "</div></div></div>");
        out.println("</div></header>");

        out.println("<main class=\"vx-content\">");
        out.println(body);
        out.println("</main>");

        out.println("<footer class=\"vx-footer\">");
        out.println("<span>Copyright &copy; 2026 EventXpress &bull; Pure Java Servlet + JDBC Portal</span>");
        out.println("<span>Active portal sessions: " + activeCount + "</span>");
        out.println("</footer></div></div></div></body></html>");
    }
}
