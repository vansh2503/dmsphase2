package com.dms.controller;

import com.dms.dto.request.CreateBookingRequest;
import com.dms.dto.request.UpdateBookingRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.BookingResponse;
import com.dms.dto.response.PageResponse;
import com.dms.entity.enums.PaymentStatus;
import com.dms.security.JwtTokenProvider;
import com.dms.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Booking Controller - REST API for booking management
 * Handles sales orders, payments, and deliveries
 */
@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
@Slf4j
public class BookingController {

    private final BookingService bookingService;
    private final JwtTokenProvider tokenProvider;

    /**
     * Create a new booking
     * POST /api/bookings
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Create booking request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        BookingResponse response = bookingService.createBooking(request, dealerId);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<BookingResponse>builder()
                        .success(true)
                        .message("Booking created successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get booking by ID
     * GET /api/bookings/{id}
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get booking by ID: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        BookingResponse response = bookingService.getBookingById(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<BookingResponse>builder()
                        .success(true)
                        .message("Booking retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get bookings with pagination and searching
     * GET /api/bookings
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<BookingResponse>>> getBookingsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "bookingDate,desc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get bookings paginated: page={}, size={}, search={}", page, size, search);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        String property = sort[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        PageResponse<BookingResponse> response = bookingService.getBookingsPaginated(dealerId, search, pageable);
        
        return ResponseEntity.ok(
                ApiResponse.<PageResponse<BookingResponse>>builder()
                        .success(true)
                        .message("Bookings retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get all bookings (unpaginated list)
     * GET /api/bookings/all
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getAllBookings(
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get all bookings unpaginated request received");
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<BookingResponse> response = bookingService.getAllBookings(dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<List<BookingResponse>>builder()
                        .success(true)
                        .message("Bookings retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Get bookings by payment status
     * GET /api/bookings/payment-status/{status}
     */
    @GetMapping("/payment-status/{status}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getBookingsByPaymentStatus(
            @PathVariable PaymentStatus status,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Get bookings by payment status: {}", status);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        List<BookingResponse> response = bookingService.getBookingsByPaymentStatus(dealerId, status);
        
        return ResponseEntity.ok(
                ApiResponse.<List<BookingResponse>>builder()
                        .success(true)
                        .message("Bookings retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Update booking
     * PUT /api/bookings/{id}
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBooking(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBookingRequest request,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Update booking request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        BookingResponse response = bookingService.updateBooking(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<BookingResponse>builder()
                        .success(true)
                        .message("Booking updated successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Delete booking
     * DELETE /api/bookings/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBooking(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Delete booking request: {}", id);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        bookingService.deleteBooking(id, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Booking deleted successfully")
                        .build()
        );
    }

    /**
     * Update final sale amount (DEALER only)
     * PATCH /api/bookings/{id}/final-amount
     */
    @PatchMapping("/{id}/final-amount")
    @PreAuthorize("hasRole('DEALER')")
    public ResponseEntity<ApiResponse<BookingResponse>> updateFinalSaleAmount(
            @PathVariable Long id,
            @RequestParam BigDecimal finalSaleAmount,
            @RequestHeader("Authorization") String authHeader) {
        
        log.info("Update final sale amount for booking {}: {}", id, finalSaleAmount);
        Long dealerId = getDealerIdFromToken(authHeader);
        
        UpdateBookingRequest request = UpdateBookingRequest.builder()
                .finalSaleAmount(finalSaleAmount)
                .build();
        
        BookingResponse response = bookingService.updateBooking(id, request, dealerId);
        
        return ResponseEntity.ok(
                ApiResponse.<BookingResponse>builder()
                        .success(true)
                        .message("Final sale amount updated successfully")
                        .data(response)
                        .build()
        );
    }

    /**
     * Extract dealer ID from JWT token
     */
    private Long getDealerIdFromToken(String authHeader) {
        String token = authHeader.substring(7); // Remove "Bearer " prefix
        return tokenProvider.getDealerIdFromToken(token);
    }
}
