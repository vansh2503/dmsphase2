package com.dms.dto.response;

import com.dms.entity.enums.DeliveryStatus;
import com.dms.entity.enums.PaymentMode;
import com.dms.entity.enums.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Response DTO for Booking entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BookingResponse {

    private Long id;
    private Long dealerId;
    private String dealerName;
    private Long customerId;
    private String customerName;
    private Long carId;
    private String carName;
    private String carDetails; // Add carDetails field for frontend compatibility
    private Long employeeId;
    private String employeeName;
    private Long leadId;
    private String bookingNumber;
    private LocalDate bookingDate;
    private BigDecimal bookingAmount;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private BigDecimal finalAmount;
    private PaymentStatus paymentStatus;
    private DeliveryStatus deliveryStatus;
    private LocalDate deliveryDate;
    private PaymentMode paymentMode;
    private String transactionId;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
