package com.dms.service;

import com.dms.entity.User;
import com.dms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Account Unlock Service
 * Automatically unlocks user accounts when lock period expires
 * Runs every 1 minute to check for accounts that should be unlocked
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AccountUnlockService {

    private final UserRepository userRepository;

    /**
     * Scheduled job to unlock accounts
     * Runs every 1 minute (60,000 milliseconds)
     * Unlocks accounts where lockedUntil < current time
     */
    @Scheduled(fixedRate = 60000) // Every 1 minute
    @Transactional
    public void unlockExpiredAccounts() {
        LocalDateTime now = LocalDateTime.now();
        
        // Find all locked accounts where lock period has expired
        List<User> lockedUsers = userRepository.findByAccountLockedTrueAndLockedUntilBefore(now);
        
        if (!lockedUsers.isEmpty()) {
            log.info("Found {} accounts to unlock", lockedUsers.size());
            
            for (User user : lockedUsers) {
                // Unlock account
                user.setAccountLocked(false);
                user.setLockedUntil(null);
                user.setFailedLoginAttempts(0);
                
                userRepository.save(user);
                
                log.info("Account unlocked for user: {} (email: {})", user.getId(), user.getEmail());
            }
            
            log.info("Successfully unlocked {} accounts", lockedUsers.size());
        }
    }

    /**
     * Manually unlock a specific user account
     * Can be called by admin endpoints
     * 
     * @param userId The user ID to unlock
     * @return true if account was unlocked, false if user not found or not locked
     */
    @Transactional
    public boolean unlockAccount(Long userId) {
        return userRepository.findById(userId)
                .map(user -> {
                    if (Boolean.TRUE.equals(user.getAccountLocked())) {
                        user.setAccountLocked(false);
                        user.setLockedUntil(null);
                        user.setFailedLoginAttempts(0);
                        userRepository.save(user);
                        
                        log.info("Account manually unlocked for user: {} (email: {})", user.getId(), user.getEmail());
                        return true;
                    }
                    return false;
                })
                .orElse(false);
    }

    /**
     * Get count of currently locked accounts
     * 
     * @return Number of locked accounts
     */
    @Transactional(readOnly = true)
    public long getLockedAccountCount() {
        return userRepository.countByAccountLockedTrue();
    }

    /**
     * Get count of accounts that should be unlocked
     * 
     * @return Number of accounts with expired lock period
     */
    @Transactional(readOnly = true)
    public long getExpiredLockCount() {
        LocalDateTime now = LocalDateTime.now();
        return userRepository.countByAccountLockedTrueAndLockedUntilBefore(now);
    }
}
