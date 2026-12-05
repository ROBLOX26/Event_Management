package com.eventxpress.web;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;

/**
 * Protects all {@code /portal/*} routes except {@code /portal/login} by requiring a signed-in {@link PortalUser}.
 */
public class PortalAuthFilter implements Filter {

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;
        String path = request.getServletPath();
        if ("/portal/login".equals(path)) {
            chain.doFilter(req, res);
            return;
        }
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute(PortalServlet.SESSION_USER) == null) {
            response.sendRedirect(request.getContextPath() + "/portal/login");
            return;
        }
        chain.doFilter(req, res);
    }
}
