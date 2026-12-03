package com.eventhub.servlet;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Set;

/**
 * Servlet CORS filter for all {@code /api/*} endpoints.
 * Explicitly allows the Vite React frontend origin ({@code http://localhost:5173})
 * with {@code Access-Control-Allow-Credentials: true} so Tomcat {@code HttpSession}
 * cookies persist across cross-origin API requests (never using wildcard {@code *}).
 */
@WebFilter("/api/*")
public class CorsFilter implements Filter {

    private static final String DEFAULT_ALLOWED_ORIGIN = "http://localhost:5173";
    private static final Set<String> ALLOWED_ORIGINS = Set.of(
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000"
    );

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        String requestOrigin = httpRequest.getHeader("Origin");
        String allowedOrigin = (requestOrigin != null && ALLOWED_ORIGINS.contains(requestOrigin))
                ? requestOrigin
                : DEFAULT_ALLOWED_ORIGIN;

        httpResponse.setHeader("Access-Control-Allow-Origin", allowedOrigin);
        httpResponse.setHeader("Vary", "Origin");
        httpResponse.setHeader("Access-Control-Allow-Credentials", "true");
        httpResponse.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        httpResponse.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
        httpResponse.setHeader("Access-Control-Max-Age", "3600");

        if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
            httpResponse.setStatus(HttpServletResponse.SC_NO_CONTENT);
            return;
        }

        // Enforce origin / custom-header check on cookie-authenticated state-changing requests
        String method = httpRequest.getMethod();
        if ("POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method)
                || "DELETE".equalsIgnoreCase(method) || "PATCH".equalsIgnoreCase(method)) {
            String xRequestedWith = httpRequest.getHeader("X-Requested-With");
            boolean originAllowed = requestOrigin != null && ALLOWED_ORIGINS.contains(requestOrigin);
            if (!originAllowed && !"XMLHttpRequest".equalsIgnoreCase(xRequestedWith)) {
                httpResponse.setStatus(HttpServletResponse.SC_FORBIDDEN);
                httpResponse.setContentType("application/json;charset=UTF-8");
                httpResponse.getWriter().write("{\"success\":false,\"error\":\"Cross-origin request rejected.\"}");
                return;
            }
        }

        chain.doFilter(request, response);
    }
}
