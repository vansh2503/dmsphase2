package com.dms.interceptor;

import com.dms.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * User Context Interceptor
 * Extracts user and dealer information from JWT token and adds to MDC
 * Enables automatic user/dealer context in all logs
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class UserContextInterceptor implements HandlerInterceptor {

    private final JwtTokenProvider tokenProvider;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        try {
            String authHeader = request.getHeader("Authorization");
            
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                if (tokenProvider.validateToken(token)) {
                    // Extract user ID from token
                    String userId = tokenProvider.getUserIdStringFromToken(token);
                    if (userId != null) {
                        MDC.put("userId", userId);
                    }
                    
                    // Extract dealer ID from token
                    String dealerId = tokenProvider.getDealerIdStringFromToken(token);
                    if (dealerId != null) {
                        MDC.put("dealerId", dealerId);
                    }
                    
                    // Extract role from token
                    String role = tokenProvider.getRoleFromToken(token);
                    if (role != null) {
                        MDC.put("role", role);
                    }
                }
            }
        } catch (Exception e) {
            log.debug("Could not extract user context from token", e);
        }
        
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, 
                                Object handler, Exception ex) {
        // Clean up MDC after request completion
        MDC.remove("userId");
        MDC.remove("dealerId");
        MDC.remove("role");
    }
}
