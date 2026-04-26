package com.dms.repository;

import com.dms.entity.RolePermission;
import com.dms.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for RolePermission entity
 * Maps roles to permissions for dynamic access control
 */
@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {

    // Find all permissions for a role
    List<RolePermission> findByRole(Role role);

    // Find permission codes for a role
    @Query("SELECT rp.permission.permissionCode FROM RolePermission rp WHERE rp.role = :role AND rp.permission.isActive = true")
    List<String> findPermissionCodesByRole(@Param("role") Role role);

    // Check if role has specific permission
    @Query("SELECT COUNT(rp) > 0 FROM RolePermission rp WHERE rp.role = :role AND rp.permission.permissionCode = :permissionCode AND rp.permission.isActive = true")
    boolean hasPermission(@Param("role") Role role, @Param("permissionCode") String permissionCode);

    // Find roles with specific permission
    @Query("SELECT rp.role FROM RolePermission rp WHERE rp.permission.permissionCode = :permissionCode")
    List<Role> findRolesByPermissionCode(@Param("permissionCode") String permissionCode);

    // Count permissions for a role
    @Query("SELECT COUNT(rp) FROM RolePermission rp WHERE rp.role = :role AND rp.permission.isActive = true")
    Long countPermissionsByRole(@Param("role") Role role);

    // Delete permission from role
    void deleteByRoleAndPermissionId(Role role, Long permissionId);
}
