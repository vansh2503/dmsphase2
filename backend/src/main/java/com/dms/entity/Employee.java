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
 * Employee Entity - Multi-tenant (belongs to dealer)
 * Represents dealership staff members
 */
@Entity
@Table(name = "employees", 
    uniqueConstraints = {
        @UniqueConstraint(name = "unique_employee_code_per_dealer", 
                         columnNames = {"dealer_id", "employee_code"})
    },
    indexes = {
        @Index(name = "idx_dealer_id", columnList = "dealer_id"),
        @Index(name = "idx_employee_code", columnList = "employee_code"),
        @Index(name = "idx_active_deleted", columnList = "is_active, is_deleted")
    }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class Employee extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dealer_id", nullable = false)
    private Dealer dealer;

    @Column(name = "employee_code", nullable = false, length = 50)
    private String employeeCode;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(nullable = false, length = 200)
    private String phone;

    @Column(length = 100)
    private String designation;

    @Column(name = "date_of_joining")
    private LocalDate dateOfJoining;

    @Column(precision = 10, scale = 2)
    private BigDecimal salary;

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
