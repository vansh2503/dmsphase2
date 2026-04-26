package com.dms.service;

import com.dms.dto.response.DealerInventoryResponse;
import com.dms.entity.DealerInventory;
import com.dms.repository.DealerInventoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DealerInventoryService {

    private final DealerInventoryRepository dealerInventoryRepository;

    @Transactional(readOnly = true)
    public Page<DealerInventoryResponse> getDealerInventory(Long dealerId, String search, Pageable pageable) {
        return dealerInventoryRepository.searchByDealerId(dealerId, search, pageable)
                .map(this::mapToResponse);
    }
    
    @Transactional(readOnly = true)
    public List<DealerInventoryResponse> getAllDealerInventory(Long dealerId) {
        return dealerInventoryRepository.findAllByDealerId(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DealerInventoryResponse getById(Long id, Long dealerId) {
        DealerInventory inventory = dealerInventoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventory not found"));
        if (!inventory.getDealer().getId().equals(dealerId)) {
            throw new RuntimeException("Access denied");
        }
        return mapToResponse(inventory);
    }

    @Transactional(readOnly = true)
    public Long getCount(Long dealerId) {
        return dealerInventoryRepository.countAvailableByDealerId(dealerId);
    }

    private DealerInventoryResponse mapToResponse(DealerInventory inv) {
        return DealerInventoryResponse.builder()
                .id(inv.getId())
                .masterCarId(inv.getMasterCar().getId())
                .carFullName(inv.getMasterCar().getFullName())
                .quantityAssigned(inv.getQuantityAssigned())
                .quantityAvailable(inv.getQuantityAvailable())
                .quantitySold(inv.getQuantitySold())
                .make(inv.getMasterCar().getBrand())
                .model(inv.getMasterCar().getModel())
                .variant(inv.getMasterCar().getVariant())
                .year(inv.getMasterCar().getYear())
                .price(inv.getMasterCar().getPrice())
                .updatedAt(inv.getUpdatedAt())
                .build();
    }
}
