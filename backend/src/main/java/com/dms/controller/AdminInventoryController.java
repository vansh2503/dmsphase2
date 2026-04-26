package com.dms.controller;

import com.dms.dto.request.CreateMasterCarRequest;
import com.dms.dto.request.ProcessInventoryRequestDto;
import com.dms.dto.request.AllocateInventoryRequest;
import com.dms.dto.response.ApiResponse;
import com.dms.dto.response.InventoryRequestResponse;
import com.dms.dto.response.MasterCarResponse;
import com.dms.dto.response.PageResponse;
import com.dms.dto.response.DealerInventoryResponse;
import com.dms.service.InventoryRequestService;
import com.dms.service.MasterCarService;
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

@RestController
@RequestMapping("/api/v1/admin/inventory")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class AdminInventoryController {

    private final MasterCarService masterCarService;
    private final InventoryRequestService inventoryRequestService;

    // Master Car Endpoints
    @PostMapping("/master-cars")
    public ResponseEntity<ApiResponse<MasterCarResponse>> createMasterCar(
            @Valid @RequestBody CreateMasterCarRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<MasterCarResponse>builder()
                        .success(true)
                        .message("Master Car created successfully")
                        .data(masterCarService.createMasterCar(request))
                        .build()
        );
    }

    @GetMapping("/master-cars")
    public ResponseEntity<ApiResponse<PageResponse<MasterCarResponse>>> getMasterCars(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "brand,asc") String[] sort,
            @RequestParam(required = false) String search) {
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<MasterCarResponse> resPage = masterCarService.getMasterCarsPaginated(search, pageable);
        
        return ResponseEntity.ok(ApiResponse.<PageResponse<MasterCarResponse>>builder()
                .success(true).data(PageResponse.<MasterCarResponse>builder()
                        .content(resPage.getContent())
                        .pageNumber(resPage.getNumber())
                        .pageSize(resPage.getSize())
                        .totalElements(resPage.getTotalElements())
                        .totalPages(resPage.getTotalPages())
                        .last(resPage.isLast())
                        .build())
                .build());
    }

    @DeleteMapping("/master-cars/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMasterCar(@PathVariable Long id) {
        masterCarService.deleteMasterCar(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder().success(true).message("Deleted successfully").build());
    }

    @PutMapping("/master-cars/{id}")
    public ResponseEntity<ApiResponse<MasterCarResponse>> updateMasterCar(
            @PathVariable Long id,
            @Valid @RequestBody CreateMasterCarRequest request) {
        return ResponseEntity.ok(
                ApiResponse.<MasterCarResponse>builder()
                        .success(true)
                        .message("Master Car updated successfully")
                        .data(masterCarService.updateMasterCar(id, request))
                        .build()
        );
    }

    // Requests Endpoints
    @GetMapping("/requests")
    public ResponseEntity<ApiResponse<PageResponse<InventoryRequestResponse>>> getAllRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String[] sort,
            @RequestParam(required = false) Long dealerId) {
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<InventoryRequestResponse> resPage = inventoryRequestService.getAllRequestsForAdmin(dealerId, pageable);
        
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

    @PostMapping("/requests/{id}/process")
    public ResponseEntity<ApiResponse<InventoryRequestResponse>> processRequest(
            @PathVariable Long id,
            @Valid @RequestBody ProcessInventoryRequestDto request) {
        return ResponseEntity.ok(ApiResponse.<InventoryRequestResponse>builder()
                .success(true).data(inventoryRequestService.processRequest(id, request)).build());
    }

    @GetMapping("/allocations")
    public ResponseEntity<ApiResponse<PageResponse<DealerInventoryResponse>>> getAllocations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedAt,desc") String[] sort,
            @RequestParam(required = false) Long dealerId) {
        
        Sort.Direction direction = sort.length > 1 && sort[1].equalsIgnoreCase("desc") 
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sort[0]));
        
        Page<DealerInventoryResponse> resPage = inventoryRequestService.getAllAllocations(dealerId, pageable);
        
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

    @PostMapping("/allocate")
    public ResponseEntity<ApiResponse<DealerInventoryResponse>> allocateInventory(
            @Valid @RequestBody AllocateInventoryRequest request) {
        return ResponseEntity.ok(ApiResponse.<DealerInventoryResponse>builder()
                .success(true)
                .message("Inventory allocated successfully")
                .data(inventoryRequestService.allocateInventory(request))
                .build());
    }
}
