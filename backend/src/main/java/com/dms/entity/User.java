package com.dms.entity;

import com.dms.converter.EncryptedStringConverter;
import com.dms.entity.base.AuditableEntity;
import com.dms.entity.enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.UUID;

/**
 * User Entity - Base authentication table
 * Represents all users in the system (ADMIN, DEALER, EMPLOYEE)
 */
@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_email", columnList = "email"),
    @Index(name = "idx_role", columnList = "role"),
    @Index(name = "idx_uuid", columnList = "uuid"),
    @Index(name = "idx_active_deleted", columnList = "is_active, is_deleted"),
    @Index(name = "idx_locked", columnList = "account_locked"),
    @Index(name = "idx_expiry", columnList = "expiry_date")
})
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class User extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 36)
    private String uuid = UUID.randomUUID().toString();

    @Convert(converter = EncryptedStringConverter.class)
    @Column(nullable = false, unique = true, length = 500)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    // Primary role (for backward compatibility and main role)
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    // Additional roles (for employees who can have multiple roles)
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role")
    @Enumerated(EnumType.STRING)
    private java.util.Set<Role> roles = new java.util.HashSet<>();

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    // Account Lockout Fields
    @Column(name = "failed_login_attempts", nullable = false)
    private Integer failedLoginAttempts = 0;

    @Column(name = "account_locked", nullable = false)
    private Boolean accountLocked = false;

    @Column(name = "locked_until")
    private LocalDateTime lockedUntil;

    // Account Expiration
    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    // Multi-Factor Authentication (MFA) Fields
    @Column(name = "mfa_enabled", nullable = false)
    private Boolean mfaEnabled = false;

    @Column(name = "mfa_secret", length = 100)
    private String mfaSecret;

    @PrePersist
    protected void onCreate() {
        if (uuid == null) {
            uuid = UUID.randomUUID().toString();
        }
        if (isActive == null) {
            isActive = true;
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
        if (failedLoginAttempts == null) {
            failedLoginAttempts = 0;
        }
        if (accountLocked == null) {
            accountLocked = false;
        }
        if (mfaEnabled == null) {
            mfaEnabled = false;
        }
        // Initialize roles set with primary role
        if (roles == null) {
            roles = new java.util.HashSet<>();
        }
        if (role != null && !roles.contains(role)) {
            roles.add(role);
        }
    }

    /**
     * Add a role to the user
     */
    public void addRole(Role newRole) {
        if (roles == null) {
            roles = new java.util.HashSet<>();
        }
        roles.add(newRole);
    }

    /**
     * Remove a role from the user
     */
    public void removeRole(Role roleToRemove) {
        if (roles != null) {
            roles.remove(roleToRemove);
        }
    }

    /**
     * Check if user has a specific role
     */
    public boolean hasRole(Role roleToCheck) {
        return roles != null && roles.contains(roleToCheck);
    }

    /**
     * Get all roles as comma-separated string
     */
    public String getRolesAsString() {
        if (roles == null || roles.isEmpty()) {
            return role != null ? role.name() : "";
        }
        return String.join(",", roles.stream().map(Role::name).toArray(String[]::new));
    }
}
