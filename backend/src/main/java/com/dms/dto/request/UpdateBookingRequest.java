package com.dms.dto.request;

import com.dms.entity.enums.DeliveryStatus;
import com.dms.entity.enums.PaymentStatus;
import jakarta.validation.constraints.DecimalMin;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Request DTO for updating a booking
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateBookingRequest {

    private PaymentStatus paymentStatus;

    private DeliveryStatus deliveryStatus;

    private LocalDate deliveryDate;

    @DecimalMin(value = "0.0", inclusive = false, message = "Final sale amount must be greater than 0")
    private BigDecimal finalSaleAmount;

    private String notes;
}
