package com.dms.entity;

import com.dms.entity.base.AuditableEntity;

import com.dms.entity.enums.LeadSource;
import com.dms.entity.enums.LeadStatus;
import com.dms.entity.enums.Priority;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Lead Entity - Sales Pipeline (Multi-tenant)
 * Tracks potential sales opportunities
 */
@Entity
@Table(name = "leads",
    indexes = {
        @Index(name = "idx_dealer_id", columnList = "dealer_id"),
        @Index(name = "idx_employee_id", columnList = "employee_id"),
        @Index(name = "idx_customer_id", columnList = "customer_id"),
        @Index(name = "idx_status", columnList = "status"),
        @Index(name = "idx_priority", columnList = "priority"),
        @Index(name = "idx_deleted", columnList = "is_deleted")
    }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@lombok.Builder
public class Lead extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dealer_id", nullable = false)
    private Dealer dealer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "car_id")
    private DealerInventory car;

    @Enumerated(EnumType.STRING)
    @Column(name = "lead_source", nullable = false, length = 20)
    private LeadSource leadSource;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LeadStatus status = LeadStatus.NEW;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority = Priority.MEDIUM;

    @Column(name = "expected_close_date")
    private LocalDate expectedCloseDate;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "lost_reason", columnDefinition = "TEXT")
    private String lostReason;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @PrePersist
    protected void onCreate() {
        if (status == null) {
            status = LeadStatus.NEW;
        }
        if (priority == null) {
            priority = Priority.MEDIUM;
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }
}
