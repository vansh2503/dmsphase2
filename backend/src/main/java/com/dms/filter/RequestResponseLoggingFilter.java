package com.dms.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Request/Response Logging Filter
 * Logs all API requests and responses with performance metrics
 */
@Component
@Order(2)
@RequiredArgsConstructor
@Slf4j
public class RequestResponseLoggingFilter implements Filter {

    private final ObjectMapper objectMapper;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        // Skip logging for static resources and actuator endpoints
        String uri = httpRequest.getRequestURI();
        if (uri.contains("/swagger") || uri.contains("/api-docs") || uri.contains("/webjars")) {
            chain.doFilter(request, response);
            return;
        }

        // Wrap request and response to cache content
        ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(httpRequest);
        ContentCachingResponseWrapper wrappedResponse = new ContentCachingResponseWrapper(httpResponse);

        long startTime = System.currentTimeMillis();

        try {
            // Log request
            logRequest(wrappedRequest);

            // Process request
            chain.doFilter(wrappedRequest, wrappedResponse);

        } finally {
            long duration = System.currentTimeMillis() - startTime;

            // Log response
            logResponse(wrappedResponse, duration);

            // Copy response body to actual response
            wrappedResponse.copyBodyToResponse();
        }
    }

    private void logRequest(ContentCachingRequestWrapper request) {
        try {
            Map<String, Object> logData = new HashMap<>();
            logData.put("type", "REQUEST");
            logData.put("method", request.getMethod());
            logData.put("uri", request.getRequestURI());
            logData.put("queryString", request.getQueryString());
            logData.put("remoteAddr", request.getRemoteAddr());
            logData.put("userAgent", request.getHeader("User-Agent"));
            
            // Add user info from MDC if available
            String userId = MDC.get("userId");
            String dealerId = MDC.get("dealerId");
            if (userId != null) logData.put("userId", userId);
            if (dealerId != null) logData.put("dealerId", dealerId);

            log.info("API Request: {}", objectMapper.writeValueAsString(logData));
        } catch (Exception e) {
            log.error("Error logging request", e);
        }
    }

    private void logResponse(ContentCachingResponseWrapper response, long duration) {
        try {
            Map<String, Object> logData = new HashMap<>();
            logData.put("type", "RESPONSE");
            logData.put("status", response.getStatus());
            logData.put("duration", duration + "ms");
            
            // Add user info from MDC if available
            String userId = MDC.get("userId");
            String dealerId = MDC.get("dealerId");
            if (userId != null) logData.put("userId", userId);
            if (dealerId != null) logData.put("dealerId", dealerId);

            // Log level based on status code
            if (response.getStatus() >= 500) {
                log.error("API Response: {}", objectMapper.writeValueAsString(logData));
            } else if (response.getStatus() >= 400) {
                log.warn("API Response: {}", objectMapper.writeValueAsString(logData));
            } else {
                log.info("API Response: {}", objectMapper.writeValueAsString(logData));
            }
        } catch (Exception e) {
            log.error("Error logging response", e);
        }
    }
}
