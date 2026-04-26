package com.dms.service;

import com.dms.dto.request.CreateMasterCarRequest;
import com.dms.dto.response.MasterCarResponse;
import com.dms.entity.MasterCar;
import com.dms.exception.ResourceNotFoundException;
import com.dms.repository.MasterCarRepository;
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
public class MasterCarService {

    private final MasterCarRepository masterCarRepository;

    public MasterCarResponse createMasterCar(CreateMasterCarRequest request) {
        log.info("Creating new master car: {} {}", request.getBrand(), request.getModel());
        
        MasterCar car = new MasterCar();
        car.setBrand(request.getBrand());
        car.setModel(request.getModel());
        car.setVariant(request.getVariant());
        car.setYear(request.getYear());
        car.setFuelType(request.getFuelType());
        car.setTransmission(request.getTransmission());
        car.setPrice(request.getPrice());
        car.setTotalStock(request.getTotalStock());
        car.setAvailableStock(request.getAvailableStock() != null ? request.getAvailableStock() : request.getTotalStock());
        car.setIsDeleted(false);

        MasterCar savedCar = masterCarRepository.save(car);
        return mapToResponse(savedCar);
    }

    @Transactional(readOnly = true)
    public MasterCarResponse getMasterCarById(Long id) {
        MasterCar car = masterCarRepository.findById(id)
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("MasterCar", "id", id));
        return mapToResponse(car);
    }

    @Transactional(readOnly = true)
    public Page<MasterCarResponse> getMasterCarsPaginated(String search, Pageable pageable) {
        return masterCarRepository.searchMasterCarsPaginated(search, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<MasterCarResponse> getAllActiveMasterCars() {
        return masterCarRepository.findAllActive().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteMasterCar(Long id) {
        MasterCar car = masterCarRepository.findById(id)
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("MasterCar", "id", id));
        car.setIsDeleted(true);
        masterCarRepository.save(car);
    }

    public MasterCarResponse updateMasterCar(Long id, CreateMasterCarRequest request) {
        log.info("Updating master car: {}", id);
        
        MasterCar car = masterCarRepository.findById(id)
                .filter(c -> !c.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("MasterCar", "id", id));
        
        car.setBrand(request.getBrand());
        car.setModel(request.getModel());
        car.setVariant(request.getVariant());
        car.setYear(request.getYear());
        car.setFuelType(request.getFuelType());
        car.setTransmission(request.getTransmission());
        car.setPrice(request.getPrice());
        car.setTotalStock(request.getTotalStock());
        
        // Only update availableStock if explicitly provided, otherwise keep existing
        if (request.getAvailableStock() != null) {
            car.setAvailableStock(request.getAvailableStock());
        }

        MasterCar updatedCar = masterCarRepository.save(car);
        return mapToResponse(updatedCar);
    }

    private MasterCarResponse mapToResponse(MasterCar car) {
        MasterCarResponse res = new MasterCarResponse();
        res.setId(car.getId());
        res.setMake(car.getBrand());
        res.setModel(car.getModel());
        res.setVariant(car.getVariant());
        res.setYear(car.getYear());
        res.setFuelType(car.getFuelType());
        res.setTransmission(car.getTransmission());
        res.setPrice(car.getPrice());
        res.setBasePrice(car.getPrice()); // Alias for frontend compatibility
        res.setTotalStock(car.getTotalStock());
        res.setGlobalStock(car.getTotalStock()); // Alias for frontend compatibility
        res.setAvailableStock(car.getAvailableStock());
        res.setFullName(car.getFullName());
        res.setCreatedAt(car.getCreatedAt());
        res.setUpdatedAt(car.getUpdatedAt());
        return res;
    }
}
