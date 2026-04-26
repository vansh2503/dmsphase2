package com.dms.repository;

import com.dms.entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Permission entity
 * Manages granular permissions for access control
 */
@Repository
public interface PermissionRepository extends JpaRepository<Permission, Long> {

    // Find by permission code
    Optional<Permission> findByPermissionCode(String permissionCode);

    // Find by resource
    List<Permission> findByResource(String resource);

    // Find by resource and action
    Optional<Permission> findByResourceAndAction(String resource, String action);

    // Find active permissions
    @Query("SELECT p FROM Permission p WHERE p.isActive = true")
    List<Permission> findAllActive();

    // Find by resource (active only)
    @Query("SELECT p FROM Permission p WHERE p.resource = :resource AND p.isActive = true")
    List<Permission> findActiveByResource(@Param("resource") String resource);

    // Check if permission exists
    boolean existsByPermissionCode(String permissionCode);

    // Count permissions
    @Query("SELECT COUNT(p) FROM Permission p WHERE p.isActive = true")
    Long countActive();
}
