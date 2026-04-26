package com.dms.repository;

import com.dms.entity.InventoryRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryRequestRepository extends JpaRepository<InventoryRequest, Long> {

    @Query("SELECT r FROM InventoryRequest r WHERE r.dealer.id = :dealerId")
    Page<InventoryRequest> findByDealerIdPaginated(@Param("dealerId") Long dealerId, Pageable pageable);

    @Query("SELECT r FROM InventoryRequest r WHERE :dealerId IS NULL OR r.dealer.id = :dealerId")
    Page<InventoryRequest> findAllPaginated(@Param("dealerId") Long dealerId, Pageable pageable);
    
    @Query("SELECT r FROM InventoryRequest r WHERE r.dealer.id = :dealerId")
    List<InventoryRequest> findByDealerId(@Param("dealerId") Long dealerId);
}
