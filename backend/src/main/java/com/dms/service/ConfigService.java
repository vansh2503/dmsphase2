package com.dms.service;

import com.dms.entity.AppConfig;
import com.dms.entity.enums.ConfigScope;
import com.dms.entity.enums.ConfigType;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.AppConfigRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Configuration Service
 * Manages dynamic application configuration with caching
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ConfigService {

    private final AppConfigRepository configRepository;
    private final ObjectMapper objectMapper;

    /**
     * Get configuration value with scope hierarchy (USER > DEALER > SYSTEM)
     */
    @Cacheable(value = "config", key = "#key + '_' + #scope + '_' + #scopeId")
    @Transactional(readOnly = true)
    public String getConfigValue(String key, ConfigScope scope, Long scopeId) {
        log.debug("Getting config: key={}, scope={}, scopeId={}", key, scope, scopeId);

        // Try to get scoped config first
        if (scope != ConfigScope.SYSTEM && scopeId != null) {
            Optional<AppConfig> scopedConfig = configRepository
                    .findByConfigKeyAndConfigScopeAndScopeId(key, scope, scopeId);
            if (scopedConfig.isPresent() && scopedConfig.get().getIsActive()) {
                return scopedConfig.get().getConfigValue();
            }
        }

        // Fall back to system config
        Optional<AppConfig> systemConfig = configRepository
                .findByConfigKeyAndConfigScope(key, ConfigScope.SYSTEM);
        
        return systemConfig
                .filter(AppConfig::getIsActive)
                .map(AppConfig::getConfigValue)
                .orElse(null);
    }

    /**
     * Get configuration value as String (default scope: SYSTEM)
     */
    @Cacheable(value = "config", key = "#key")
    @Transactional(readOnly = true)
    public String getString(String key) {
        return getConfigValue(key, ConfigScope.SYSTEM, null);
    }

    /**
     * Get configuration value as Integer
     */
    @Transactional(readOnly = true)
    public Integer getInt(String key) {
        String value = getString(key);
        return value != null ? Integer.parseInt(value) : null;
    }

    /**
     * Get configuration value as Long
     */
    @Transactional(readOnly = true)
    public Long getLong(String key) {
        String value = getString(key);
        return value != null ? Long.parseLong(value) : null;
    }

    /**
     * Get configuration value as Boolean
     */
    @Transactional(readOnly = true)
    public Boolean getBoolean(String key) {
        String value = getString(key);
        return value != null ? Boolean.parseBoolean(value) : null;
    }

    /**
     * Get configuration value as JSON object
     */
    @Transactional(readOnly = true)
    public <T> T getJson(String key, Class<T> clazz) {
        String value = getString(key);
        if (value == null) return null;
        
        try {
            return objectMapper.readValue(value, clazz);
        } catch (Exception e) {
            log.error("Error parsing JSON config: {}", key, e);
            return null;
        }
    }

    /**
     * Create or update configuration
     */
    @CacheEvict(value = "config", allEntries = true)
    public AppConfig saveConfig(String key, String value, ConfigType type, 
                                 ConfigScope scope, Long scopeId, String description) {
        log.info("Saving config: key={}, scope={}, scopeId={}", key, scope, scopeId);

        Optional<AppConfig> existing = scopeId != null
                ? configRepository.findByConfigKeyAndConfigScopeAndScopeId(key, scope, scopeId)
                : configRepository.findByConfigKeyAndConfigScope(key, scope);

        AppConfig config;
        if (existing.isPresent()) {
            config = existing.get();
            config.setConfigValue(value);
            config.setConfigType(type);
            config.setDescription(description);
        } else {
            config = new AppConfig();
            config.setConfigKey(key);
            config.setConfigValue(value);
            config.setConfigType(type);
            config.setConfigScope(scope);
            config.setScopeId(scopeId);
            config.setDescription(description);
            config.setIsActive(true);
            config.setIsEncrypted(false);
        }

        return configRepository.save(config);
    }

    /**
     * Delete configuration
     */
    @CacheEvict(value = "config", allEntries = true)
    public void deleteConfig(Long id) {
        log.info("Deleting config: id={}", id);
        configRepository.deleteById(id);
    }

    /**
     * Get all active configurations
     */
    @Transactional(readOnly = true)
    public List<AppConfig> getAllActiveConfigs() {
        return configRepository.findByIsActiveTrue();
    }

    /**
     * Get configurations by scope
     */
    @Transactional(readOnly = true)
    public List<AppConfig> getConfigsByScope(ConfigScope scope) {
        return configRepository.findByConfigScopeAndIsActiveTrue(scope);
    }

    /**
     * Get configuration by ID
     */
    @Transactional(readOnly = true)
    public AppConfig getConfigById(Long id) {
        return configRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Configuration", "id", id));
    }

    /**
     * Clear configuration cache
     */
    @CacheEvict(value = "config", allEntries = true)
    public void clearCache() {
        log.info("Configuration cache cleared");
    }
}
