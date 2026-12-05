package com.eventxpress.web;

import jakarta.servlet.ServletContext;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.http.HttpSessionEvent;
import jakarta.servlet.http.HttpSessionListener;
import lombok.extern.slf4j.Slf4j;

import java.util.concurrent.atomic.AtomicInteger;

/**
 * Tracks live servlet portal sessions in {@link ServletContext} using a thread-safe {@link AtomicInteger}.
 */
@Slf4j
public class PortalLifecycleListener implements ServletContextListener, HttpSessionListener {

    public static final String ACTIVE_SESSIONS_ATTR = "activePortalSessions";

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        sce.getServletContext().setAttribute(ACTIVE_SESSIONS_ATTR, new AtomicInteger(0));
        log.info("EventXpress Servlet Portal initialized.");
    }

    @Override
    public void sessionCreated(HttpSessionEvent se) {
        AtomicInteger counter = (AtomicInteger) se.getSession().getServletContext().getAttribute(ACTIVE_SESSIONS_ATTR);
        if (counter != null) counter.incrementAndGet();
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent se) {
        AtomicInteger counter = (AtomicInteger) se.getSession().getServletContext().getAttribute(ACTIVE_SESSIONS_ATTR);
        if (counter != null) counter.updateAndGet(v -> Math.max(0, v - 1));
    }
}
