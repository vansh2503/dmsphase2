package com.dms.filter;

import com.dms.entity.IdempotencyKey;
import com.dms.service.IdempotencyService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Optional;

/**
 * Idempotency Filter
 * Intercepts POST/PUT requests with Idempotency-Key header
 * Returns cached response for duplicate requests
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class IdempotencyFilter implements Filter {

    private final IdempotencyService idempotencyService;
    private final ObjectMapper objectMapper;

    private static final String IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        String method = httpRequest.getMethod();
        String idempotencyKey = httpRequest.getHeader(IDEMPOTENCY_KEY_HEADER);

        // Only process POST and PUT requests with Idempotency-Key header
        if (idempotencyKey == null || (!method.equals("POST") && !method.equals("PUT"))) {
            chain.doFilter(request, response);
            return;
        }

        // Wrap request and response to cache content
        ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(httpRequest);
        ContentCachingResponseWrapper wrappedResponse = new ContentCachingResponseWrapper(httpResponse);

        try {
            // Check if key already exists
            Optional<IdempotencyKey> existingKey = idempotencyService.findByKey(idempotencyKey);

            if (existingKey.isPresent()) {
                // Key exists - validate request body matches
                String requestBody = getRequestBody(wrappedRequest);
                
                if (!idempotencyService.validateKey(idempotencyKey, requestBody)) {
                    // Same key, different data - conflict
                    log.warn("Idempotency key conflict: {} for endpoint: {}", idempotencyKey, httpRequest.getRequestURI());
                    sendConflictResponse(httpResponse, idempotencyKey);
                    return;
                }

                // Same key, same data - return cached response
                IdempotencyKey cachedKey = existingKey.get();
                log.info("Returning cached response for idempotency key: {}", idempotencyKey);
                sendCachedResponse(httpResponse, cachedKey);
                return;
            }

            // New key - process request normally
            chain.doFilter(wrappedRequest, wrappedResponse);

            // Store response for future idempotent requests
            String requestBody = getRequestBody(wrappedRequest);
            String responseBody = getResponseBody(wrappedResponse);
            int statusCode = wrappedResponse.getStatus();
            String endpoint = httpRequest.getRequestURI();

            // Only cache successful responses (2xx)
            if (statusCode >= 200 && statusCode < 300) {
                idempotencyService.store(idempotencyKey, requestBody, responseBody, statusCode, method, endpoint);
                log.info("Stored idempotency key: {} for endpoint: {}", idempotencyKey, endpoint);
            }

            // Copy cached response to actual response
            wrappedResponse.copyBodyToResponse();

        } catch (Exception e) {
            log.error("Error processing idempotency filter", e);
            chain.doFilter(wrappedRequest, wrappedResponse);
        }
    }

    private String getRequestBody(ContentCachingRequestWrapper request) throws IOException {
        byte[] content = request.getContentAsByteArray();
        if (content.length > 0) {
            return new String(content, StandardCharsets.UTF_8);
        }
        return "";
    }

    private String getResponseBody(ContentCachingResponseWrapper response) {
        byte[] content = response.getContentAsByteArray();
        if (content.length > 0) {
            return new String(content, StandardCharsets.UTF_8);
        }
        return "";
    }

    private void sendCachedResponse(HttpServletResponse response, IdempotencyKey cachedKey) throws IOException {
        response.setStatus(cachedKey.getResponseStatus());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(cachedKey.getResponseBody());
        response.getWriter().flush();
    }

    private void sendConflictResponse(HttpServletResponse response, String idempotencyKey) throws IOException {
        response.setStatus(HttpStatus.CONFLICT.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        
        Map<String, Object> errorResponse = Map.of(
            "status", HttpStatus.CONFLICT.value(),
            "error", "Conflict",
            "message", "Idempotency key already used with different request data",
            "idempotencyKey", idempotencyKey
        );
        
        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
        response.getWriter().flush();
    }
}
