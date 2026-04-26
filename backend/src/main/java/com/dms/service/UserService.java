package com.dms.service;

import com.dms.dto.response.UserResponse;
import com.dms.entity.User;
import com.dms.entity.enums.Role;
import com.dms.exception.ConflictException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * User Service
 * Handles user-related business logic
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserService {
    
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    
    /**
     * Create a new user
     */
    public User createUser(String email, String password, Role role) {
        log.info("Creating user with email: {} and role: {}", email, role);
        
        // Check if email already exists
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email already exists: " + email);
        }
        
        // Create user
        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setIsActive(true);
        user.setIsDeleted(false);
        
        User savedUser = userRepository.save(user);
        log.info("User created successfully with id: {}", savedUser.getId());
        
        return savedUser;
    }
    
    /**
     * Get user by ID
     */
    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .filter(user -> !user.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }
    
    /**
     * Get user by email
     */
    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .filter(user -> !user.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
    
    /**
     * Get user by UUID
     */
    @Transactional(readOnly = true)
    public User getUserByUuid(String uuid) {
        return userRepository.findByUuid(uuid)
                .filter(user -> !user.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User", "uuid", uuid));
    }
    
    /**
     * Get all active users
     */
    @Transactional(readOnly = true)
    public List<UserResponse> getAllActiveUsers() {
        return userRepository.findAllActive().stream()
                .map(user -> modelMapper.map(user, UserResponse.class))
                .collect(Collectors.toList());
    }
    
    /**
     * Get users by role
     */
    @Transactional(readOnly = true)
    public List<UserResponse> getUsersByRole(Role role) {
        return userRepository.findActiveUsersByRole(role).stream()
                .map(user -> modelMapper.map(user, UserResponse.class))
                .collect(Collectors.toList());
    }
    
    /**
     * Update user active status
     */
    public UserResponse updateUserStatus(Long id, boolean isActive) {
        log.info("Updating user status for id: {} to {}", id, isActive);
        
        User user = getUserById(id);
        user.setIsActive(isActive);
        
        User updatedUser = userRepository.save(user);
        log.info("User status updated successfully");
        
        return modelMapper.map(updatedUser, UserResponse.class);
    }
    
    /**
     * Update user entity (for internal service use)
     */
    public User updateUser(User user) {
        log.info("Updating user with id: {}", user.getId());
        return userRepository.save(user);
    }
    
    /**
     * Update last login time
     */
    public void updateLastLogin(Long userId) {
        User user = getUserById(userId);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
    }
    
    /**
     * Soft delete user
     */
    public void deleteUser(Long id) {
        log.info("Soft deleting user with id: {}", id);
        
        User user = getUserById(id);
        user.setIsDeleted(true);
        user.setIsActive(false);
        
        userRepository.save(user);
        log.info("User soft deleted successfully");
    }
    
    /**
     * Check if email exists
     */
    @Transactional(readOnly = true)
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    /**
     * Unlock user account (Admin only)
     */
    public void unlockAccount(Long userId) {
        log.info("Unlocking account for user ID: {}", userId);
        
        User user = getUserById(userId);
        user.setAccountLocked(false);
        user.setLockedUntil(null);
        user.setFailedLoginAttempts(0);
        userRepository.save(user);
        
        log.info("Account unlocked successfully for user: {}", user.getEmail());
    }

    /**
     * Set account expiry date (Admin only)
     */
    public void setExpiryDate(Long userId, java.time.LocalDate expiryDate) {
        log.info("Setting expiry date for user ID: {} to {}", userId, expiryDate);
        
        User user = getUserById(userId);
        user.setExpiryDate(expiryDate);
        userRepository.save(user);
        
        log.info("Expiry date set successfully for user: {}", user.getEmail());
    }

    /**
     * Reset failed login attempts (Admin only)
     */
    public void resetFailedAttempts(Long userId) {
        log.info("Resetting failed login attempts for user ID: {}", userId);
        
        User user = getUserById(userId);
        user.setFailedLoginAttempts(0);
        userRepository.save(user);
        
        log.info("Failed login attempts reset for user: {}", user.getEmail());
    }

    /**
     * Add role to user (Admin only)
     */
    public void addRoleToUser(Long userId, String roleName) {
        log.info("Adding role {} to user ID: {}", roleName, userId);
        
        User user = getUserById(userId);
        Role role = Role.valueOf(roleName.toUpperCase());
        user.addRole(role);
        userRepository.save(user);
        
        log.info("Role {} added to user: {}", roleName, user.getEmail());
    }

    /**
     * Remove role from user (Admin only)
     */
    public void removeRoleFromUser(Long userId, String roleName) {
        log.info("Removing role {} from user ID: {}", roleName, userId);
        
        User user = getUserById(userId);
        Role role = Role.valueOf(roleName.toUpperCase());
        user.removeRole(role);
        userRepository.save(user);
        
        log.info("Role {} removed from user: {}", roleName, user.getEmail());
    }

    /**
     * Get all roles for a user
     */
    @Transactional(readOnly = true)
    public java.util.Set<String> getUserRoles(Long userId) {
        User user = getUserById(userId);
        java.util.Set<String> roleNames = new java.util.HashSet<>();
        
        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            user.getRoles().forEach(role -> roleNames.add(role.name()));
        } else {
            roleNames.add(user.getRole().name());
        }
        
        return roleNames;
    }
    
    /**
     * Map user to response DTO
     */
    public UserResponse mapToResponse(User user) {
        return modelMapper.map(user, UserResponse.class);
    }
}
