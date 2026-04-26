package com.dms.controller;

import com.dms.dto.request.LoginRequest;
import com.dms.dto.request.RegisterDealerRequest;
import com.dms.dto.request.VerifyOtpRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.AuthResponse;
import com.dms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication Controller
 * Handles authentication endpoints with session management
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Authentication", description = "Authentication and authorization endpoints")
public class AuthController {

    private final AuthService authService;

    /**
     * Login endpoint with session tracking
     * POST /api/v1/auth/login
     */
    @PostMapping("/login")
    @Operation(
        summary = "User login",
        description = "Authenticate user and return JWT token or MFA required response. Supports account lockout after 3 failed attempts."
    )
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Login successful or MFA required"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid credentials"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Account locked or expired")
    })
    public ResponseEntity<ApiResponse<Object>> login(@Valid @RequestBody LoginRequest request,
                                                      HttpServletRequest httpRequest) {
        log.info("Login request received for email: {}", request.getEmail());
        
        Object response = authService.login(request, httpRequest);
        
        return ResponseEntity.ok(
                ApiResponse.<Object>builder()
                        .success(true)
                        .message("Login successful")
                        .data(response)
                        .build()
        );
    }

    /**
     * Verify OTP endpoint for MFA
     * POST /api/v1/auth/verify-otp
     */
    @PostMapping("/verify-otp")
    @Operation(
        summary = "Verify OTP for MFA",
        description = "Verify OTP and issue JWT token after successful MFA verification"
    )
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "OTP verified successfully"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid or expired OTP")
    })
    public ResponseEntity<ApiResponse<AuthResponse>> verifyOtp(@Valid @RequestBody VerifyOtpRequest request,
                                                                HttpServletRequest httpRequest) {
        log.info("OTP verification request received for user ID: {}", request.getUserId());
        
        AuthResponse authResponse = authService.verifyOtp(request, httpRequest);
        
        return ResponseEntity.ok(
                ApiResponse.<AuthResponse>builder()
                        .success(true)
                        .message("OTP verified successfully")
                        .data(authResponse)
                        .build()
        );
    }

    /**
     * Register endpoint with session tracking
     * POST /api/v1/auth/register
     */
    @PostMapping("/register")
    @Operation(
        summary = "Register new dealer",
        description = "Register a new dealer account with user credentials"
    )
    @ApiResponses(value = {
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Registration successful"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Email already exists")
    })
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterDealerRequest request,
                                                               HttpServletRequest httpRequest) {
        log.info("Registration request received for email: {}", request.getEmail());
        
        AuthResponse authResponse = authService.register(request, httpRequest);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<AuthResponse>builder()
                        .success(true)
                        .message("Registration successful")
                        .data(authResponse)
                        .build()
        );
    }

    /**
     * Refresh token endpoint with session validation
     * POST /api/v1/auth/refresh
     */
    @PostMapping("/refresh")
    @Operation(
        summary = "Refresh JWT token",
        description = "Get a new JWT token using existing valid token"
    )
    @SecurityRequirement(name = "Bearer Authentication")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(@RequestHeader("Authorization") String authHeader,
                                                                   HttpServletRequest httpRequest) {
        log.info("Token refresh request received");
        
        // Extract token from Bearer header
        String token = authHeader.substring(7);
        
        AuthResponse authResponse = authService.refreshToken(token, httpRequest);
        
        return ResponseEntity.ok(
                ApiResponse.<AuthResponse>builder()
                        .success(true)
                        .message("Token refreshed successfully")
                        .data(authResponse)
                        .build()
        );
    }

    /**
     * Logout endpoint with session invalidation
     * POST /api/v1/auth/logout
     */
    @PostMapping("/logout")
    @Operation(
        summary = "Logout user",
        description = "Invalidate current session and logout user"
    )
    @SecurityRequirement(name = "Bearer Authentication")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestHeader("Authorization") String authHeader,
                                                     HttpServletRequest httpRequest) {
        log.info("Logout request received");
        
        // Extract token from Bearer header
        String token = authHeader.substring(7);
        
        // Invalidate session
        authService.logout(token, httpRequest);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Logout successful")
                        .build()
        );
    }

    /**
     * Logout from all devices
     * POST /api/v1/auth/logout-all
     */
    @PostMapping("/logout-all")
    @Operation(
        summary = "Logout from all devices",
        description = "Invalidate all active sessions for current user"
    )
    @SecurityRequirement(name = "Bearer Authentication")
    public ResponseEntity<ApiResponse<Integer>> logoutFromAllDevices(HttpServletRequest httpRequest) {
        log.info("Logout from all devices request received");
        
        // Get current user ID from security context
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Long userId = Long.parseLong(authentication.getName());
        
        int count = authService.logoutFromAllDevices(userId, httpRequest);
        
        return ResponseEntity.ok(
                ApiResponse.<Integer>builder()
                        .success(true)
                        .message("Logged out from " + count + " devices")
                        .data(count)
                        .build()
        );
    }
}
