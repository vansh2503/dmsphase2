package com.dms.entity;

import com.dms.entity.base.AuditableEntity;

import com.dms.entity.enums.TestDriveStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * TestDrive Entity - Test Drive Scheduling (Multi-tenant)
 * Manages test drive appointments
 */
@Entity
@Table(name = "test_drives",
    indexes = {
        @Index(name = "idx_dealer_id", columnList = "dealer_id"),
        @Index(name = "idx_customer_id", columnList = "customer_id"),
        @Index(name = "idx_car_id", columnList = "car_id"),
        @Index(name = "idx_scheduled_date", columnList = "scheduled_date"),
        @Index(name = "idx_status", columnList = "status"),
        @Index(name = "idx_deleted", columnList = "is_deleted")
    }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@lombok.Builder
public class TestDrive extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dealer_id", nullable = false)
    private Dealer dealer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "car_id", nullable = false)
    private DealerInventory car;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "scheduled_time", nullable = false)
    private LocalTime scheduledTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TestDriveStatus status = TestDriveStatus.SCHEDULED;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Column
    private Integer rating;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = TestDriveStatus.SCHEDULED;
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        // Validate rating is between 1 and 5
        if (rating != null && (rating < 1 || rating > 5)) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
    }
}
