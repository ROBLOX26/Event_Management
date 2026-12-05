package com.eventxpress.web;

import com.eventxpress.jdbc.AuditLogDao;
import com.eventxpress.jdbc.BookingDao;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.service.AuditLogger;
import com.eventxpress.service.AuthService;
import com.eventxpress.service.EventReportService;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.boot.web.servlet.ServletListenerRegistrationBean;
import org.springframework.boot.web.servlet.ServletRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Programmatic {@code web.xml} equivalent registering all EventXpress servlets,
 * the authentication {@link PortalAuthFilter}, and the {@link PortalLifecycleListener}.
 */
@Configuration
public class PortalWebConfig {

    @Bean
    public ServletRegistrationBean<LoginServlet> loginServlet(AuthService authService, AuditLogger auditLogger) {
        return new ServletRegistrationBean<>(new LoginServlet(authService, auditLogger), "/portal/login");
    }

    @Bean
    public ServletRegistrationBean<LogoutServlet> logoutServlet(AuditLogger auditLogger) {
        return new ServletRegistrationBean<>(new LogoutServlet(auditLogger), "/portal/logout");
    }

    @Bean
    public ServletRegistrationBean<EventsServlet> eventsServlet(EventDao eventDao, AuditLogger auditLogger) {
        return new ServletRegistrationBean<>(new EventsServlet(eventDao, auditLogger), "/portal", "/portal/events");
    }

    @Bean
    public ServletRegistrationBean<BookingsServlet> bookingsServlet(EventDao eventDao, BookingDao bookingDao,
                                                                    AuditLogger auditLogger) {
        return new ServletRegistrationBean<>(new BookingsServlet(eventDao, bookingDao, auditLogger), "/portal/bookings");
    }

    @Bean
    public ServletRegistrationBean<ReportServlet> reportServlet(EventReportService reportService, AuditLogger auditLogger) {
        return new ServletRegistrationBean<>(new ReportServlet(reportService, auditLogger), "/portal/report");
    }

    @Bean
    public ServletRegistrationBean<ActivityServlet> activityServlet(AuditLogger auditLogger, AuditLogDao auditLogDao) {
        return new ServletRegistrationBean<>(new ActivityServlet(auditLogger, auditLogDao), "/portal/activity");
    }

    @Bean
    public FilterRegistrationBean<PortalAuthFilter> portalAuthFilter() {
        FilterRegistrationBean<PortalAuthFilter> registration = new FilterRegistrationBean<>(new PortalAuthFilter());
        registration.addUrlPatterns("/portal", "/portal/*");
        return registration;
    }

    @Bean
    public ServletListenerRegistrationBean<PortalLifecycleListener> portalLifecycleListener() {
        return new ServletListenerRegistrationBean<>(new PortalLifecycleListener());
    }
}
