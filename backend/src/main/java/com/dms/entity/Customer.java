package com.dms.entity;

import com.dms.converter.EncryptedStringConverter;
import com.dms.entity.base.AuditableEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Customer Entity - Multi-tenant (belongs to dealer)
 * Represents potential and existing customers
 */
@Entity
@Table(name = "customers",
    uniqueConstraints = {
        @UniqueConstraint(name = "unique_customer_code_per_dealer",
                         columnNames = {"dealer_id", "customer_code"})
    },
    indexes = {
        @Index(name = "idx_dealer_id", columnList = "dealer_id"),
        @Index(name = "idx_employee_id", columnList = "employee_id"),
        @Index(name = "idx_phone", columnList = "phone"),
        @Index(name = "idx_email", columnList = "email"),
        @Index(name = "idx_active_deleted", columnList = "is_active, is_deleted")
    }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class Customer extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dealer_id", nullable = false)
    private Dealer dealer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @Column(name = "customer_code", nullable = false, length = 50)
    private String customerCode;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(length = 500)
    private String email;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(nullable = false, length = 200)
    private String phone;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "alternate_phone", length = 200)
    private String alternatePhone;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 10)
    private String pincode;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 100)
    private String occupation;

    @Column(name = "annual_income", precision = 12, scale = 2)
    private BigDecimal annualIncome;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @PrePersist
    protected void onCreate() {
        if (isActive == null) {
            isActive = true;
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    @Transient
    public String getFullName() {
        return firstName + " " + lastName;
    }
}
