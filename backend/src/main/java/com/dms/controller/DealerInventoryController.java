package com.dms.controller;

import com.dms.dto.request.CreateInventoryRequestDto;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.InventoryRequestResponse;
import com.dms.dto.response.MasterCarResponse;
import com.dms.dto.response.DealerInventoryResponse;
import com.dms.dto.response.PageResponse;
import com.dms.security.JwtTokenProvider;
import com.dms.service.InventoryRequestService;
import com.dms.service.MasterCarService;
import com.dms.service.DealerInventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dealer/inventory")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('DEALER')")
public class DealerInventoryController {

    private final InventoryRequestService inventoryRequestService;
    private final MasterCarService masterCarService;
    private final DealerInventoryService dealerInventoryService;
    private final JwtTokenProvider tokenProvider;

    @GetMapping("/master-catalog")
    public ResponseEntity<ApiResponse<List<MasterCarResponse>>> getMasterCatalog() {
        return ResponseEntity.ok(ApiResponse.<List<MasterCarResponse>>builder()
                .success(true)
                .data(masterCarService.getAllActiveMasterCars())
                .build());
    }

    @GetMapping("/stock")
    public ResponseEntity<ApiResponse<PageResponse<DealerInventoryResponse>>> getStock(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedAt,desc") String[] sort,
            @RequestParam(required = false) String search,
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<DealerInventoryResponse> resPage = dealerInventoryService.getDealerInventory(dealerId, search, pageable);
        
        return ResponseEntity.ok(ApiResponse.<PageResponse<DealerInventoryResponse>>builder()
                .success(true).data(PageResponse.<DealerInventoryResponse>builder()
                        .content(resPage.getContent())
                        .pageNumber(resPage.getNumber())
                        .pageSize(resPage.getSize())
                        .totalElements(resPage.getTotalElements())
                        .totalPages(resPage.getTotalPages())
                        .last(resPage.isLast())
                        .build())
                .build());
    }

    @GetMapping("/stock/all")
    public ResponseEntity<ApiResponse<List<DealerInventoryResponse>>> getAllStock(
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.ok(ApiResponse.<List<DealerInventoryResponse>>builder()
                .success(true)
                .data(dealerInventoryService.getAllDealerInventory(dealerId))
                .build());
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<InventoryRequestResponse>> requestVehicles(
            @Valid @RequestBody CreateInventoryRequestDto request,
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<InventoryRequestResponse>builder()
                        .success(true)
                        .data(inventoryRequestService.createRequest(request, dealerId))
                        .build()
        );
    }

    @PutMapping("/request/{id}")
    public ResponseEntity<ApiResponse<InventoryRequestResponse>> resubmitRequest(
            @PathVariable Long id,
            @Valid @RequestBody CreateInventoryRequestDto request,
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.ok(ApiResponse.<InventoryRequestResponse>builder()
                .success(true)
                .data(inventoryRequestService.resubmitRequest(id, request, dealerId))
                .build());
    }

    @GetMapping("/requests")
    public ResponseEntity<ApiResponse<PageResponse<InventoryRequestResponse>>> getRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String[] sort,
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<InventoryRequestResponse> resPage = inventoryRequestService.getRequestsForDealer(dealerId, pageable);
        
        return ResponseEntity.ok(ApiResponse.<PageResponse<InventoryRequestResponse>>builder()
                .success(true).data(PageResponse.<InventoryRequestResponse>builder()
                        .content(resPage.getContent())
                        .pageNumber(resPage.getNumber())
                        .pageSize(resPage.getSize())
                        .totalElements(resPage.getTotalElements())
                        .totalPages(resPage.getTotalPages())
                        .last(resPage.isLast())
                        .build())
                .build());
    }

    @GetMapping("/available")
    public ResponseEntity<ApiResponse<List<DealerInventoryResponse>>> getAvailableInventory(
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.ok(ApiResponse.<List<DealerInventoryResponse>>builder()
                .success(true)
                .data(dealerInventoryService.getAllDealerInventory(dealerId))
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DealerInventoryResponse>> getById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.ok(ApiResponse.<DealerInventoryResponse>builder()
                .success(true)
                .data(dealerInventoryService.getById(id, dealerId))
                .build());
    }

    @GetMapping("/stats/count")
    public ResponseEntity<ApiResponse<Long>> getInventoryCount(
            @RequestHeader("Authorization") String authHeader) {
        Long dealerId = getDealerIdFromToken(authHeader);
        return ResponseEntity.ok(ApiResponse.<Long>builder()
                .success(true)
                .data(dealerInventoryService.getCount(dealerId))
                .build());
    }

    private Long getDealerIdFromToken(String authHeader) {
        String token = authHeader.substring(7);
        return tokenProvider.getDealerIdFromToken(token);
    }
}
