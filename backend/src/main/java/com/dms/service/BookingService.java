package com.dms.service;

import com.dms.dto.request.CreateBookingRequest;
import com.dms.dto.request.UpdateBookingRequest;
import com.dms.dto.response.BookingResponse;
import com.dms.dto.response.PageResponse;
import com.dms.entity.*;
import com.dms.entity.enums.DeliveryStatus;
import com.dms.entity.enums.PaymentStatus;
import com.dms.exception.BadRequestException;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.*;
import com.dms.util.CodeGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final DealerRepository dealerRepository;
    private final CustomerRepository customerRepository;
    private final DealerInventoryRepository dealerInventoryRepository;
    private final EmployeeRepository employeeRepository;
    private final LeadRepository leadRepository;
    private final ModelMapper modelMapper;

    public BookingResponse createBooking(CreateBookingRequest request, Long dealerId) {
        Dealer dealer = dealerRepository.findById(dealerId)
                .orElseThrow(() -> new ResourceNotFoundException("Dealer not found"));

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        DealerInventory car = dealerInventoryRepository.findById(request.getCarId())
                .orElseThrow(() -> new ResourceNotFoundException("Car not found in inventory"));

        if (car.getQuantityAvailable() <= 0) {
            throw new BadRequestException("Out of stock for this vehicle");
        }



        Employee employee = null;
        if (request.getEmployeeId() != null) {
            employee = employeeRepository.findById(request.getEmployeeId()).orElse(null);
        }

        Lead lead = null;
        if (request.getLeadId() != null) {
            lead = leadRepository.findById(request.getLeadId()).orElse(null);
        }

        BigDecimal finalAmount = request.getTotalAmount()
                .subtract(request.getDiscountAmount() != null ? request.getDiscountAmount() : BigDecimal.ZERO)
                .add(request.getTaxAmount() != null ? request.getTaxAmount() : BigDecimal.ZERO);

        String bookingNumber = CodeGenerator.generateBookingNumber();

        Booking booking = Booking.builder()
                .dealer(dealer)
                .customer(customer)
                .car(car)
                .employee(employee)
                .lead(lead)
                .bookingNumber(bookingNumber)
                .bookingDate(request.getBookingDate())
                .bookingAmount(request.getBookingAmount())
                .totalAmount(request.getTotalAmount())
                .discountAmount(request.getDiscountAmount())
                .taxAmount(request.getTaxAmount())
                .finalAmount(finalAmount)
                .paymentStatus(PaymentStatus.PENDING)
                .deliveryStatus(DeliveryStatus.PENDING)
                .paymentMode(request.getPaymentMode())
                .transactionId(request.getTransactionId())
                .notes(request.getNotes())
                .isDeleted(false)
                .build();

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, Long dealerId) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        return mapToResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(Long dealerId) {
        return bookingRepository.findByDealerIdAndIsDeletedFalse(dealerId).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PageResponse<BookingResponse> getBookingsPaginated(Long dealerId, String search, Pageable pageable) {
        Page<Booking> page = bookingRepository.searchBookingsPaginated(dealerId, search, pageable);
        List<BookingResponse> content = page.getContent().stream().map(this::mapToResponse).collect(Collectors.toList());
        return PageResponse.<BookingResponse>builder()
                .content(content).pageNumber(page.getNumber()).pageSize(page.getSize())
                .totalElements(page.getTotalElements()).totalPages(page.getTotalPages()).last(page.isLast()).build();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsByPaymentStatus(Long dealerId, PaymentStatus status) {
        return bookingRepository.findByDealerIdAndPaymentStatusAndIsDeletedFalse(dealerId, status).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public BookingResponse updateBooking(Long id, UpdateBookingRequest request, Long dealerId) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        boolean wasCompleted = (booking.getPaymentStatus() == PaymentStatus.PAID && booking.getDeliveryStatus() == DeliveryStatus.DELIVERED);

        // Update final sale amount (only if payment not yet PAID)
        if (request.getFinalSaleAmount() != null) {
            if (booking.getPaymentStatus() == PaymentStatus.PAID) {
                throw new BadRequestException("Cannot update final sale amount after payment is completed");
            }
            booking.setFinalAmount(request.getFinalSaleAmount());
            log.info("Final sale amount updated to {} for booking {}", request.getFinalSaleAmount(), id);
        }

        if (request.getPaymentStatus() != null) {
            booking.setPaymentStatus(request.getPaymentStatus());
        }

        if (request.getDeliveryStatus() != null) {
            booking.setDeliveryStatus(request.getDeliveryStatus());
        }
        
        boolean isCompleted = (booking.getPaymentStatus() == PaymentStatus.PAID && booking.getDeliveryStatus() == DeliveryStatus.DELIVERED);

        if (!wasCompleted && isCompleted) {
            DealerInventory car = booking.getCar();
            if (car.getQuantityAvailable() <= 0) {
                 throw new BadRequestException("Execution failed: Not enough available physical stock left to fulfill this delivery completion.");
            }
            
            car.setQuantityAvailable(car.getQuantityAvailable() - 1);
            car.setQuantitySold(car.getQuantitySold() + 1);
            dealerInventoryRepository.save(car);
        }

        if (request.getDeliveryDate() != null) booking.setDeliveryDate(request.getDeliveryDate());
        if (request.getNotes() != null) booking.setNotes(request.getNotes());

        return mapToResponse(bookingRepository.save(booking));
    }

    public void deleteBooking(Long id, Long dealerId) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        booking.setIsDeleted(true);
        bookingRepository.save(booking);
        
        // Restore inventory availability only if it was already marked as sold & delivered
        if (booking.getPaymentStatus() == PaymentStatus.PAID && booking.getDeliveryStatus() == DeliveryStatus.DELIVERED) {
            DealerInventory car = booking.getCar();
            if (car != null) {
                car.setQuantityAvailable(car.getQuantityAvailable() + 1);
                car.setQuantitySold(car.getQuantitySold() - 1);
                dealerInventoryRepository.save(car);
            }
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        BookingResponse response = modelMapper.map(booking, BookingResponse.class);
        response.setDealerId(booking.getDealer().getId());
        response.setDealerName(booking.getDealer().getBusinessName());
        response.setCustomerId(booking.getCustomer().getId());
        response.setCustomerName(booking.getCustomer().getFirstName() + " " + booking.getCustomer().getLastName());
        response.setCarId(booking.getCar().getId());
        response.setCarName(booking.getCar().getMasterCar().getFullName());
        response.setCarDetails(booking.getCar().getMasterCar().getFullName()); // Add carDetails field

        if (booking.getEmployee() != null) {
            response.setEmployeeId(booking.getEmployee().getId());
            response.setEmployeeName(booking.getEmployee().getFirstName() + " " + booking.getEmployee().getLastName());
        }
        if (booking.getLead() != null) {
            response.setLeadId(booking.getLead().getId());
        }
        return response;
    }
}
