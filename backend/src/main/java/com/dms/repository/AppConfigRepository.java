package com.dms.repository;

import com.dms.entity.AppConfig;
import com.dms.entity.enums.ConfigScope;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppConfigRepository extends JpaRepository<AppConfig, Long> {
    
    Optional<AppConfig> findByConfigKeyAndConfigScopeAndScopeId(String configKey, ConfigScope configScope, Long scopeId);
    
    Optional<AppConfig> findByConfigKeyAndConfigScope(String configKey, ConfigScope configScope);
    
    List<AppConfig> findByConfigScopeAndIsActiveTrue(ConfigScope configScope);
    
    List<AppConfig> findByIsActiveTrue();
}
