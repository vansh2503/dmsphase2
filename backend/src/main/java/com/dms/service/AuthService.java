package com.dms.service;

import com.dms.dto.request.LoginRequest;
import com.dms.dto.request.RegisterDealerRequest;
import com.dms.dto.request.VerifyOtpRequest;
import com.dms.dto.response.AuthResponse;
import com.dms.dto.response.DealerResponse;
import com.dms.dto.response.MfaRequiredResponse;
import com.dms.dto.response.UserResponse;
import com.dms.entity.Dealer;
import com.dms.entity.User;
import com.dms.entity.enums.Role;
import com.dms.exception.UnauthorizedException;
import com.dms.repository.DealerRepository;
import com.dms.repository.EmployeeRepository;
import com.dms.repository.UserRepository;
import com.dms.security.JwtTokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication Service
 * Handles login, registration, token management, and session tracking
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserService userService;
    private final DealerService dealerService;
    private final SessionService sessionService;
    private final AuditLogService auditLogService;
    private final TokenBlacklistService tokenBlacklistService;
    private final OtpService otpService;
    private final UserRepository userRepository;
    private final DealerRepository dealerRepository;
    private final EmployeeRepository employeeRepository;
    private final ModelMapper modelMapper;

    @Value("${jwt.expiration}")
    private long jwtExpirationMs;

    /**
     * Login user with session tracking, account lockout, expiration checks, and MFA
     * Returns AuthResponse if MFA disabled, throws MfaRequiredException if MFA enabled
     */
    public Object login(LoginRequest request, HttpServletRequest httpRequest) {
        log.info("Login attempt for email: {}", request.getEmail());

        // Get user first to check lockout and expiration
        User user = userService.getUserByEmail(request.getEmail());

        // Check if account is locked
        if (Boolean.TRUE.equals(user.getAccountLocked())) {
            if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(java.time.LocalDateTime.now())) {
                long minutesRemaining = java.time.Duration.between(java.time.LocalDateTime.now(), user.getLockedUntil()).toMinutes();
                auditLogService.logAction(user.getId(), null, "LOGIN_FAILED_LOCKED", "USER", user.getId(), 
                        null, null, httpRequest, 403, "Account locked");
                throw new UnauthorizedException("Account is locked. Try again in " + minutesRemaining + " minutes.");
            } else {
                // Auto-unlock if lock period expired
                user.setAccountLocked(false);
                user.setLockedUntil(null);
                user.setFailedLoginAttempts(0);
                userRepository.save(user);
            }
        }

        // Check if account is expired
        if (user.getExpiryDate() != null && user.getExpiryDate().isBefore(java.time.LocalDate.now())) {
            auditLogService.logAction(user.getId(), null, "LOGIN_FAILED_EXPIRED", "USER", user.getId(), 
                    null, null, httpRequest, 403, "Account expired");
            throw new UnauthorizedException("Account has expired. Please contact administrator.");
        }

        try {
            // Authenticate user
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            // Check if user is active
            if (!user.getIsActive()) {
                auditLogService.logAction(user.getId(), null, "LOGIN_FAILED", "USER", user.getId(), 
                        null, null, httpRequest, 401, "Account is inactive");
                throw new UnauthorizedException("Account is inactive");
            }

            // Reset failed login attempts on successful login
            if (user.getFailedLoginAttempts() > 0) {
                user.setFailedLoginAttempts(0);
                userRepository.save(user);
            }

            // Check if MFA is enabled
            if (Boolean.TRUE.equals(user.getMfaEnabled())) {
                // Generate OTP
                String otp = otpService.generateOtp(user.getId(), user.getEmail());
                long expiresInSeconds = otpService.getRemainingSeconds(user.getId());
                
                // Log MFA required
                Long dealerId = getDealerIdForUser(user);
                auditLogService.logAction(user.getId(), dealerId, "LOGIN_MFA_REQUIRED", "USER", user.getId(), 
                        null, null, httpRequest, 200, "MFA verification required");
                
                log.info("MFA required for user: {} - OTP generated", user.getEmail());
                
                // Return MFA required response (do not issue JWT yet)
                return MfaRequiredResponse.create(user.getId(), user.getEmail(), expiresInSeconds);
            }

            // MFA disabled - proceed with normal JWT issuance
            // Update last login
            userService.updateLastLogin(user.getId());

            // Get dealer ID if applicable
            Long dealerId = getDealerIdForUser(user);

            // Generate token
            String token = tokenProvider.generateToken(user, dealerId);

            // Create session
            sessionService.createSession(user.getId(), token, httpRequest, jwtExpirationMs);

            // Log successful login
            auditLogService.logAction(user.getId(), dealerId, "LOGIN", "USER", user.getId(), 
                    null, null, httpRequest, 200, null);

            // Build response
            AuthResponse response = AuthResponse.builder()
                    .accessToken(token)
                    .tokenType("Bearer")
                    .expiresIn(jwtExpirationMs)
                    .user(modelMapper.map(user, UserResponse.class))
                    .build();

            // Add dealer info if user is DEALER
            if (user.getRole() == Role.DEALER && dealerId != null) {
                Dealer dealer = dealerRepository.findById(dealerId).orElse(null);
                if (dealer != null) {
                    response.setDealer(modelMapper.map(dealer, DealerResponse.class));
                }
            }

            log.info("Login successful for user: {}", user.getEmail());
            return response;

        } catch (AuthenticationException e) {
            log.error("Authentication failed for email: {}", request.getEmail());
            
            // Increment failed login attempts
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);
            
            // Lock account after 3 failed attempts (skip for ADMIN role)
            if (attempts >= 3 && user.getRole() != Role.ADMIN) {
                user.setAccountLocked(true);
                user.setLockedUntil(java.time.LocalDateTime.now().plusMinutes(10));
                userRepository.save(user);
                
                auditLogService.logAction(user.getId(), null, "ACCOUNT_LOCKED", "USER", user.getId(), 
                        null, null, httpRequest, 403, "Account locked after 3 failed attempts");
                throw new UnauthorizedException("Account locked after 3 failed login attempts. Try again in 10 minutes.");
            }
            
            userRepository.save(user);
            auditLogService.logAction(user.getId(), null, "LOGIN_FAILED", "USER", user.getId(), 
                    null, null, httpRequest, 401, "Invalid credentials - Attempt " + attempts);
            throw new UnauthorizedException("Invalid email or password. Attempts remaining: " + (3 - attempts));
        }
    }

    /**
     * Register new dealer with session tracking
     */
    public AuthResponse register(RegisterDealerRequest request, HttpServletRequest httpRequest) {
        log.info("Registration attempt for email: {}", request.getEmail());

        // Register dealer (this creates user and dealer)
        DealerResponse dealerResponse = dealerService.registerDealer(request);

        // Get user
        User user = userService.getUserByEmail(request.getEmail());

        // Get dealer ID
        Long dealerId = dealerResponse.getId();

        // Generate token
        String token = tokenProvider.generateToken(user, dealerId);

        // Create session
        sessionService.createSession(user.getId(), token, httpRequest, jwtExpirationMs);

        // Log registration
        auditLogService.logAction(user.getId(), dealerId, "REGISTER", "DEALER", dealerId, 
                null, null, httpRequest, 201, null);

        // Build response
        AuthResponse response = AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtExpirationMs)
                .user(modelMapper.map(user, UserResponse.class))
                .dealer(dealerResponse)
                .build();

        log.info("Registration successful for user: {}", user.getEmail());
        return response;
    }

    /**
     * Refresh token with session validation
     */
    public AuthResponse refreshToken(String token, HttpServletRequest httpRequest) {
        log.info("Token refresh attempt");

        // Validate token
        if (!tokenProvider.validateToken(token)) {
            throw new UnauthorizedException("Invalid or expired token");
        }

        // Validate session
        if (!sessionService.isSessionValid(token)) {
            throw new UnauthorizedException("Session expired or invalid");
        }

        // Get user from token
        String email = tokenProvider.getEmailFromToken(token);
        User user = userService.getUserByEmail(email);

        // Check if user is active
        if (!user.getIsActive()) {
            throw new UnauthorizedException("Account is inactive");
        }

        // Get dealer ID if applicable
        Long dealerId = getDealerIdForUser(user);

        // Generate new token
        String newToken = tokenProvider.generateToken(user, dealerId);

        // Invalidate old session and create new one
        sessionService.invalidateSession(token);
        sessionService.createSession(user.getId(), newToken, httpRequest, jwtExpirationMs);

        // Log token refresh
        auditLogService.logAction(user.getId(), dealerId, "TOKEN_REFRESH", "USER", user.getId(), 
                null, null, httpRequest, 200, null);

        // Build response
        AuthResponse response = AuthResponse.builder()
                .accessToken(newToken)
                .tokenType("Bearer")
                .expiresIn(jwtExpirationMs)
                .user(modelMapper.map(user, UserResponse.class))
                .build();

        log.info("Token refresh successful for user: {}", user.getEmail());
        return response;
    }

    /**
     * Logout user (invalidate session and blacklist token)
     */
    public void logout(String token, HttpServletRequest httpRequest) {
        log.info("Logout attempt");

        // Get user from token
        String email = tokenProvider.getEmailFromToken(token);
        User user = userService.getUserByEmail(email);
        Long dealerId = getDealerIdForUser(user);

        // Get token expiration
        java.util.Date expirationDate = tokenProvider.getExpirationDateFromToken(token);

        // Add token to blacklist
        tokenBlacklistService.blacklistToken(token, user.getId(), expirationDate, "LOGOUT");

        // Invalidate session
        sessionService.invalidateSession(token);

        // Log logout
        auditLogService.logAction(user.getId(), dealerId, "LOGOUT", "USER", user.getId(), 
                null, null, httpRequest, 200, null);

        log.info("Logout successful for user: {} (token blacklisted)", user.getEmail());
    }

    /**
     * Logout from all devices
     */
    public int logoutFromAllDevices(Long userId, HttpServletRequest httpRequest) {
        log.info("Logout from all devices for user: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        Long dealerId = getDealerIdForUser(user);

        // Invalidate all sessions
        int count = sessionService.invalidateAllUserSessions(userId);

        // Log logout from all devices
        auditLogService.logAction(userId, dealerId, "LOGOUT_ALL_DEVICES", "USER", userId, 
                null, null, httpRequest, 200, null);

        log.info("Logged out from {} devices for user: {}", count, userId);
        return count;
    }

    /**
     * Verify OTP and issue JWT token
     * Called after successful login when MFA is enabled
     */
    public AuthResponse verifyOtp(VerifyOtpRequest request, HttpServletRequest httpRequest) {
        log.info("OTP verification attempt for user ID: {}", request.getUserId());

        // Get user
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        // Check if user is active
        if (!user.getIsActive()) {
            throw new UnauthorizedException("Account is inactive");
        }

        // Validate OTP
        boolean isValid = otpService.validateOtp(request.getUserId(), request.getOtp());
        
        if (!isValid) {
            // Log failed OTP verification
            Long dealerId = getDealerIdForUser(user);
            auditLogService.logAction(user.getId(), dealerId, "OTP_VERIFICATION_FAILED", "USER", user.getId(), 
                    null, null, httpRequest, 401, "Invalid or expired OTP");
            
            log.warn("OTP verification failed for user: {}", user.getEmail());
            throw new UnauthorizedException("Invalid or expired OTP");
        }

        // OTP verified successfully - proceed with JWT issuance
        // Update last login
        userService.updateLastLogin(user.getId());

        // Get dealer ID if applicable
        Long dealerId = getDealerIdForUser(user);

        // Generate token
        String token = tokenProvider.generateToken(user, dealerId);

        // Create session
        sessionService.createSession(user.getId(), token, httpRequest, jwtExpirationMs);

        // Log successful OTP verification and login
        auditLogService.logAction(user.getId(), dealerId, "LOGIN_MFA_SUCCESS", "USER", user.getId(), 
                null, null, httpRequest, 200, "OTP verified successfully");

        // Build response
        AuthResponse response = AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtExpirationMs)
                .user(modelMapper.map(user, UserResponse.class))
                .build();

        // Add dealer info if user is DEALER
        if (user.getRole() == Role.DEALER && dealerId != null) {
            Dealer dealer = dealerRepository.findById(dealerId).orElse(null);
            if (dealer != null) {
                response.setDealer(modelMapper.map(dealer, DealerResponse.class));
            }
        }

        log.info("OTP verification successful for user: {}", user.getEmail());
        return response;
    }

    /**
     * Get dealer ID for user based on role
     */
    private Long getDealerIdForUser(User user) {
        return switch (user.getRole()) {
            case DEALER -> dealerRepository.findByUserId(user.getId())
                    .map(Dealer::getId)
                    .orElse(null);
            case EMPLOYEE -> employeeRepository.findByUserId(user.getId())
                    .map(employee -> employee.getDealer().getId())
                    .orElse(null);
            default -> null;
        };
    }
}
