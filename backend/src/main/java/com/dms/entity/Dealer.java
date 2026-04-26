package com.dms.entity;

import com.dms.converter.EncryptedStringConverter;
import com.dms.entity.base.AuditableEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * Dealer Entity - Represents dealership businesses
 * One dealer can have multiple employees
 */
@Entity
@Table(name = "dealers", indexes = {
    @Index(name = "idx_dealer_code", columnList = "dealer_code"),
    @Index(name = "idx_business_name", columnList = "business_name"),
    @Index(name = "idx_active_deleted", columnList = "is_active, is_deleted")
})
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class Dealer extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "dealer_code", nullable = false, unique = true, length = 50)
    private String dealerCode;

    @Column(name = "business_name", nullable = false)
    private String businessName;

    @Column(name = "contact_person", nullable = false)
    private String contactPerson;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(nullable = false, length = 200)
    private String phone;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(length = 100)
    private String country = "India";

    @Column(length = 10)
    private String pincode;

    @Column(name = "gst_number", length = 50)
    private String gstNumber;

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
        if (country == null) {
            country = "India";
        }
    }
}
