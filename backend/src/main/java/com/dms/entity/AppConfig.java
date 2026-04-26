package com.dms.entity;

import com.dms.entity.base.AuditableEntity;

import com.dms.entity.enums.ConfigScope;
import com.dms.entity.enums.ConfigType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * App Configuration Entity
 * Stores dynamic system configuration (key-value pairs)
 */
@Entity
@Table(name = "app_config", 
    uniqueConstraints = @UniqueConstraint(name = "unique_config", columnNames = {"config_key", "config_scope", "scope_id"}),
    indexes = {
        @Index(name = "idx_key", columnList = "config_key"),
        @Index(name = "idx_scope", columnList = "config_scope, scope_id"),
        @Index(name = "idx_active", columnList = "is_active")
    }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class AppConfig extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "config_key", nullable = false, length = 100)
    private String configKey;

    @Column(name = "config_value", nullable = false, columnDefinition = "TEXT")
    private String configValue;

    @Enumerated(EnumType.STRING)
    @Column(name = "config_type", nullable = false)
    private ConfigType configType = ConfigType.STRING;

    @Enumerated(EnumType.STRING)
    @Column(name = "config_scope", nullable = false)
    private ConfigScope configScope = ConfigScope.SYSTEM;

    @Column(name = "scope_id")
    private Long scopeId;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_encrypted", nullable = false)
    private Boolean isEncrypted = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
}
