package com.dms.audit;

import com.dms.entity.Dealer;
import com.dms.entity.User;
import com.dms.entity.enums.Role;
import com.dms.repository.DealerRepository;
import com.dms.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class to verify audit fields are automatically populated
 * Tests @CreatedBy, @CreatedDate, @LastModifiedBy, @LastModifiedDate
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class AuditFieldsTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DealerRepository dealerRepository;

    @Autowired
    private EntityManager entityManager;

    /**
     * Test that audit fields are populated on entity creation
     */
    @Test
    public void testAuditFieldsOnCreate() {
        // Setup authentication context
        String testEmail = "test@dms.com";
        Authentication auth = new UsernamePasswordAuthenticationToken(
                testEmail,
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);

        // Create and save a user
        User user = new User();
        user.setEmail(testEmail);
        user.setPasswordHash("hashedPassword");
        user.setRole(Role.ADMIN);
        user.setIsActive(true);
        user.setIsDeleted(false);

        User savedUser = userRepository.save(user);

        // Verify audit fields are populated
        assertNotNull(savedUser.getCreatedAt(), "createdAt should not be null");
        assertNotNull(savedUser.getCreatedBy(), "createdBy should not be null");
        assertNotNull(savedUser.getUpdatedAt(), "updatedAt should not be null");
        assertNotNull(savedUser.getUpdatedBy(), "updatedBy should not be null");

        // Verify created_by and updated_by are set to current user
        assertEquals(testEmail, savedUser.getCreatedBy(), "createdBy should be test@dms.com");
        assertEquals(testEmail, savedUser.getUpdatedBy(), "updatedBy should be test@dms.com");

        // Clean up
        SecurityContextHolder.clearContext();
    }

    /**
     * Test that updated_by changes on entity update
     */
    @Test
    public void testAuditFieldsOnUpdate() throws InterruptedException {
        // Setup authentication context for creation
        String creator = "creator@dms.com";
        Authentication auth1 = new UsernamePasswordAuthenticationToken(
                creator,
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth1);

        // Create user
        User user = new User();
        user.setEmail("testuser@dms.com");
        user.setPasswordHash("hashedPassword");
        user.setRole(Role.DEALER);
        user.setIsActive(true);
        user.setIsDeleted(false);

        User savedUser = userRepository.save(user);
        entityManager.flush();
        Long userId = savedUser.getId();
        String originalCreatedBy = savedUser.getCreatedBy();

        // Clear the persistence context to ensure fresh fetch
        entityManager.clear();

        // Wait a moment to ensure timestamp difference
        Thread.sleep(100);

        // Change authentication context for update
        String updater = "updater@dms.com";
        Authentication auth2 = new UsernamePasswordAuthenticationToken(
                updater,
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth2);

        // Update user
        User userToUpdate = userRepository.findById(userId).orElseThrow();
        userToUpdate.setIsActive(false);
        User updatedUser = userRepository.save(userToUpdate);
        entityManager.flush();

        // Verify audit fields
        assertEquals(originalCreatedBy, updatedUser.getCreatedBy(), 
                "createdBy should not change on update");
        assertEquals(updater, updatedUser.getUpdatedBy(), 
                "updatedBy should be updater@dms.com");
        assertTrue(updatedUser.getUpdatedAt().isAfter(updatedUser.getCreatedAt()),
                "updatedAt should be after createdAt");

        // Clean up
        SecurityContextHolder.clearContext();
    }

    /**
     * Test that system is used when no authentication context
     */
    @Test
    public void testAuditFieldsWithoutAuthentication() {
        // Clear any existing authentication
        SecurityContextHolder.clearContext();

        // Create user without authentication
        User user = new User();
        user.setEmail("noauth@dms.com");
        user.setPasswordHash("hashedPassword");
        user.setRole(Role.EMPLOYEE);
        user.setIsActive(true);
        user.setIsDeleted(false);

        User savedUser = userRepository.save(user);

        // Verify audit fields use "system"
        assertNotNull(savedUser.getCreatedBy(), "createdBy should not be null");
        assertEquals("system", savedUser.getCreatedBy(), 
                "createdBy should be 'system' when no authentication");
        assertEquals("system", savedUser.getUpdatedBy(), 
                "updatedBy should be 'system' when no authentication");
    }

    /**
     * Test audit fields on related entity (Dealer)
     */
    @Test
    public void testAuditFieldsOnRelatedEntity() {
        // Setup authentication
        String testEmail = "dealer-test@dms.com";
        Authentication auth = new UsernamePasswordAuthenticationToken(
                testEmail,
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);

        // Create user first
        User user = new User();
        user.setEmail(testEmail);
        user.setPasswordHash("hashedPassword");
        user.setRole(Role.DEALER);
        user.setIsActive(true);
        user.setIsDeleted(false);
        User savedUser = userRepository.save(user);

        // Create dealer
        Dealer dealer = new Dealer();
        dealer.setUser(savedUser);
        dealer.setDealerCode("D001");
        dealer.setBusinessName("Test Motors");
        dealer.setContactPerson("John Doe");
        dealer.setPhone("1234567890");
        dealer.setIsActive(true);
        dealer.setIsDeleted(false);

        Dealer savedDealer = dealerRepository.save(dealer);

        // Verify audit fields
        assertNotNull(savedDealer.getCreatedAt());
        assertNotNull(savedDealer.getCreatedBy());
        assertNotNull(savedDealer.getUpdatedAt());
        assertNotNull(savedDealer.getUpdatedBy());
        assertEquals(testEmail, savedDealer.getCreatedBy());
        assertEquals(testEmail, savedDealer.getUpdatedBy());

        // Clean up
        SecurityContextHolder.clearContext();
    }
}
