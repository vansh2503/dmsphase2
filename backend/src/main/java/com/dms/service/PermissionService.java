package com.dms.service;

import com.dms.entity.Permission;
import com.dms.entity.enums.Role;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.PermissionRepository;
import com.dms.repository.RolePermissionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service for managing permissions and role-based access control
 * Provides granular permission checking beyond basic roles
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PermissionService {

    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;

    /**
     * Check if a role has a specific permission
     */
    @Transactional(readOnly = true)
    public boolean hasPermission(Role role, String permissionCode) {
        return rolePermissionRepository.hasPermission(role, permissionCode);
    }

    /**
     * Get all permission codes for a role
     */
    @Transactional(readOnly = true)
    public List<String> getPermissionsForRole(Role role) {
        return rolePermissionRepository.findPermissionCodesByRole(role);
    }

    /**
     * Get all permissions
     */
    @Transactional(readOnly = true)
    public List<Permission> getAllPermissions() {
        return permissionRepository.findAll();
    }

    /**
     * Get active permissions
     */
    @Transactional(readOnly = true)
    public List<Permission> getActivePermissions() {
        return permissionRepository.findAllActive();
    }

    /**
     * Get permission by code
     */
    @Transactional(readOnly = true)
    public Permission getPermissionByCode(String permissionCode) {
        return permissionRepository.findByPermissionCode(permissionCode)
                .orElseThrow(() -> new ResourceNotFoundException("Permission not found: " + permissionCode));
    }

    /**
     * Get permissions by resource
     */
    @Transactional(readOnly = true)
    public List<Permission> getPermissionsByResource(String resource) {
        return permissionRepository.findActiveByResource(resource);
    }

    /**
     * Check if user can perform action on resource
     */
    @Transactional(readOnly = true)
    public boolean canPerformAction(Role role, String resource, String action) {
        String permissionCode = resource + "_" + action;
        return hasPermission(role, permissionCode);
    }

    /**
     * Get roles that have a specific permission
     */
    @Transactional(readOnly = true)
    public List<Role> getRolesWithPermission(String permissionCode) {
        return rolePermissionRepository.findRolesByPermissionCode(permissionCode);
    }

    /**
     * Count permissions for a role
     */
    @Transactional(readOnly = true)
    public Long countPermissionsForRole(Role role) {
        return rolePermissionRepository.countPermissionsByRole(role);
    }

    /**
     * Validate permission exists
     */
    @Transactional(readOnly = true)
    public boolean permissionExists(String permissionCode) {
        return permissionRepository.existsByPermissionCode(permissionCode);
    }
}
