package com.dms.repository;

import com.dms.entity.BlacklistedToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

/**
 * Repository for BlacklistedToken entity
 */
@Repository
public interface BlacklistedTokenRepository extends JpaRepository<BlacklistedToken, Long> {

    /**
     * Check if a token exists in the blacklist by its hash
     */
    boolean existsByTokenHash(String tokenHash);

    /**
     * Delete expired tokens (cleanup job)
     * This should be called periodically to remove old tokens
     */
    @Modifying
    @Query("DELETE FROM BlacklistedToken b WHERE b.expirationDate < :now")
    int deleteExpiredTokens(@Param("now") LocalDateTime now);

    /**
     * Count expired tokens (for monitoring)
     */
    @Query("SELECT COUNT(b) FROM BlacklistedToken b WHERE b.expirationDate < :now")
    long countExpiredTokens(@Param("now") LocalDateTime now);
}
