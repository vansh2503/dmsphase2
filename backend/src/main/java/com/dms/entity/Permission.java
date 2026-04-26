package com.dms.entity;

import com.dms.entity.base.AuditableEntity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Permission Entity - Defines granular access permissions
 * Enables fine-grained access control beyond basic roles
 */
@Entity
@Table(name = "permissions", indexes = {
        @Index(name = "idx_permission_code", columnList = "permission_code"),
        @Index(name = "idx_resource_action", columnList = "resource, action")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Permission extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "permission_code", unique = true, nullable = false, length = 100)
    private String permissionCode;

    @Column(name = "permission_name", nullable = false)
    private String permissionName;

    @Column(name = "resource", nullable = false, length = 100)
    private String resource;

    @Column(name = "action", nullable = false, length = 50)
    private String action;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
