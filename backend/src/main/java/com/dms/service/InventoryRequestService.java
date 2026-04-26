package com.dms.service;

import com.dms.dto.request.CreateInventoryRequestDto;
import com.dms.dto.request.ProcessInventoryRequestDto;
import com.dms.dto.request.AllocateInventoryRequest;
import com.dms.dto.response.InventoryRequestResponse;
import com.dms.dto.response.DealerInventoryResponse;
import com.dms.entity.Dealer;
import com.dms.entity.DealerInventory;
import com.dms.entity.InventoryRequest;
import com.dms.entity.InventoryRequest.RequestStatus;
import com.dms.entity.MasterCar;
import com.dms.exception.BadRequestException;
import com.dms.exception.ForbiddenException;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.DealerInventoryRepository;
import com.dms.repository.InventoryRequestRepository;
import com.dms.repository.MasterCarRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class InventoryRequestService {

    private final InventoryRequestRepository requestRepository;
    private final MasterCarRepository masterCarRepository;
    private final DealerService dealerService;
    private final DealerInventoryRepository dealerInventoryRepository;

    public InventoryRequestResponse createRequest(CreateInventoryRequestDto dto, Long dealerId) {
        log.info("Dealer {} requesting {} of MasterCar {}", dealerId, dto.getQuantity(), dto.getMasterCarId());
        
        Dealer dealer = dealerService.getDealerById(dealerId);
        MasterCar masterCar = masterCarRepository.findById(dto.getMasterCarId())
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("MasterCar", "id", dto.getMasterCarId()));

        InventoryRequest req = new InventoryRequest();
        req.setDealer(dealer);
        req.setMasterCar(masterCar);
        req.setQuantity(dto.getQuantity());
        req.setStatus(RequestStatus.PENDING);
        req.setDealerNotes(dto.getNotes());

        return mapToResponse(requestRepository.save(req));
    }

    public InventoryRequestResponse resubmitRequest(Long requestId, CreateInventoryRequestDto dto, Long dealerId) {
        InventoryRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("InventoryRequest", "id", requestId));

        if (!req.getDealer().getId().equals(dealerId)) {
            throw new ForbiddenException("Not authorized to edit this request");
        }

        if (req.getStatus() == RequestStatus.APPROVED) {
            throw new BadRequestException("Cannot resubmit an approved request");
        }

        req.setQuantity(dto.getQuantity());
        req.setStatus(RequestStatus.RESUBMITTED);
        req.setDealerNotes(dto.getNotes());
        
        return mapToResponse(requestRepository.save(req));
    }

    public InventoryRequestResponse processRequest(Long requestId, ProcessInventoryRequestDto dto) {
        log.info("Admin processing request {} with status {}", requestId, dto.getStatus());

        InventoryRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("InventoryRequest", "id", requestId));

        if (req.getStatus() == RequestStatus.APPROVED) {
            throw new BadRequestException("Request is already approved");
        }

        if (dto.getStatus() == RequestStatus.APPROVED) {
            // Use approvedQuantity from DTO, or fall back to requested quantity
            Integer quantityToApprove = dto.getApprovedQuantity() != null ? dto.getApprovedQuantity() : req.getQuantity();
            
            MasterCar masterCar = req.getMasterCar();
            
            if (masterCar.getAvailableStock() < quantityToApprove) {
                throw new BadRequestException("Not enough available stock to approve this request");
            }

            // Deduct stock from MasterCar
            masterCar.setAvailableStock(masterCar.getAvailableStock() - quantityToApprove);
            masterCarRepository.save(masterCar);

            // Add stock to DealerInventory
            Optional<DealerInventory> existingInv = dealerInventoryRepository.findByDealerIdAndMasterCarId(req.getDealer().getId(), masterCar.getId());
            if (existingInv.isPresent()) {
                DealerInventory inv = existingInv.get();
                inv.setQuantityAssigned(inv.getQuantityAssigned() + quantityToApprove);
                inv.setQuantityAvailable(inv.getQuantityAvailable() + quantityToApprove);
                dealerInventoryRepository.save(inv);
            } else {
                DealerInventory newInv = new DealerInventory();
                newInv.setDealer(req.getDealer());
                newInv.setMasterCar(masterCar);
                newInv.setQuantityAssigned(quantityToApprove);
                newInv.setQuantityAvailable(quantityToApprove);
                newInv.setQuantitySold(0);
                dealerInventoryRepository.save(newInv);
            }
            
            // Set approved quantity in request
            req.setApprovedQuantity(quantityToApprove);
        }

        req.setStatus(dto.getStatus());
        req.setAdminNotes(dto.getAdminNotes());

        return mapToResponse(requestRepository.save(req));
    }

    @Transactional(readOnly = true)
    public Page<InventoryRequestResponse> getRequestsForDealer(Long dealerId, Pageable pageable) {
        return requestRepository.findByDealerIdPaginated(dealerId, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<InventoryRequestResponse> getAllRequestsForAdmin(Long dealerId, Pageable pageable) {
        return requestRepository.findAllPaginated(dealerId, pageable)
                .map(this::mapToResponse);
    }

    private InventoryRequestResponse mapToResponse(InventoryRequest req) {
        InventoryRequestResponse res = new InventoryRequestResponse();
        res.setId(req.getId());
        res.setDealerId(req.getDealer().getId());
        res.setDealerName(req.getDealer().getBusinessName());
        res.setMasterCarId(req.getMasterCar().getId());
        
        // Split car name into name and variant
        MasterCar car = req.getMasterCar();
        res.setCarName(car.getBrand() + " " + car.getModel());
        res.setCarVariant(car.getVariant());
        
        res.setQuantity(req.getQuantity());
        res.setApprovedQuantity(req.getApprovedQuantity());
        res.setStatus(req.getStatus());
        res.setAdminNotes(req.getAdminNotes());
        res.setDealerNotes(req.getDealerNotes());
        res.setCreatedAt(req.getCreatedAt());
        res.setUpdatedAt(req.getUpdatedAt());
        return res;
    }

    @Transactional(readOnly = true)
    public Page<DealerInventoryResponse> getAllAllocations(Long dealerId, Pageable pageable) {
        if (dealerId != null) {
            return dealerInventoryRepository.findByDealerId(dealerId, pageable)
                    .map(this::mapDealerInventoryToResponse);
        }
        return dealerInventoryRepository.findAll(pageable)
                .map(this::mapDealerInventoryToResponse);
    }

    public DealerInventoryResponse allocateInventory(AllocateInventoryRequest request) {
        log.info("Admin allocating {} units of MasterCar {} to Dealer {}", 
                request.getQuantity(), request.getMasterCarId(), request.getDealerId());
        
        Dealer dealer = dealerService.getDealerById(request.getDealerId());
        MasterCar masterCar = masterCarRepository.findById(request.getMasterCarId())
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("MasterCar", "id", request.getMasterCarId()));

        // Validate available stock
        if (masterCar.getAvailableStock() < request.getQuantity()) {
            throw new BadRequestException("Not enough available stock. Available: " + masterCar.getAvailableStock());
        }

        // Deduct from master car
        masterCar.setAvailableStock(masterCar.getAvailableStock() - request.getQuantity());
        masterCarRepository.save(masterCar);

        // Add to dealer inventory
        Optional<DealerInventory> existingInv = dealerInventoryRepository.findByDealerIdAndMasterCarId(
                dealer.getId(), masterCar.getId());
        
        DealerInventory dealerInventory;
        if (existingInv.isPresent()) {
            dealerInventory = existingInv.get();
            dealerInventory.setQuantityAssigned(dealerInventory.getQuantityAssigned() + request.getQuantity());
            dealerInventory.setQuantityAvailable(dealerInventory.getQuantityAvailable() + request.getQuantity());
        } else {
            dealerInventory = new DealerInventory();
            dealerInventory.setDealer(dealer);
            dealerInventory.setMasterCar(masterCar);
            dealerInventory.setQuantityAssigned(request.getQuantity());
            dealerInventory.setQuantityAvailable(request.getQuantity());
            dealerInventory.setQuantitySold(0);
        }
        
        dealerInventory = dealerInventoryRepository.save(dealerInventory);
        return mapDealerInventoryToResponse(dealerInventory);
    }

    private DealerInventoryResponse mapDealerInventoryToResponse(DealerInventory inv) {
        MasterCar car = inv.getMasterCar();
        Dealer dealer = inv.getDealer();
        return DealerInventoryResponse.builder()
                .id(inv.getId())
                .dealerId(dealer.getId())
                .dealerName(dealer.getBusinessName())
                .masterCarId(car.getId())
                .carFullName(car.getFullName())
                .quantityAssigned(inv.getQuantityAssigned())
                .quantityAvailable(inv.getQuantityAvailable())
                .quantitySold(inv.getQuantitySold())
                .make(car.getBrand())
                .model(car.getModel())
                .variant(car.getVariant())
                .year(car.getYear())
                .price(car.getPrice())
                .updatedAt(inv.getUpdatedAt())
                .build();
    }
}
