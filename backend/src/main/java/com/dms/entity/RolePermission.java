package com.dms.entity;

import com.dms.entity.base.AuditableEntity;

import com.dms.entity.enums.Role;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * RolePermission Entity - Maps roles to permissions
 * Enables dynamic permission assignment to roles
 */
@Entity
@Table(name = "role_permissions", 
       uniqueConstraints = @UniqueConstraint(name = "unique_role_permission", columnNames = {"role", "permission_id"}),
       indexes = {
               @Index(name = "idx_role", columnList = "role"),
               @Index(name = "idx_permission_id", columnList = "permission_id")
       })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RolePermission extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Role role;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "permission_id", nullable = false)
    private Permission permission;

    @Column(name = "granted_at", nullable = false, updatable = false)
    private LocalDateTime grantedAt;

    @PrePersist
    protected void onCreate() {
        grantedAt = LocalDateTime.now();
    }
}
