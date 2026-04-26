package com.dms.repository;

import com.dms.entity.DealerInventory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;

public interface DealerInventoryRepository extends JpaRepository<DealerInventory, Long> {

    @Query("SELECT d FROM DealerInventory d WHERE d.dealer.id = :dealerId AND d.masterCar.id = :masterCarId")
    Optional<DealerInventory> findByDealerIdAndMasterCarId(@Param("dealerId") Long dealerId, @Param("masterCarId") Long masterCarId);
    
    @Query("SELECT d FROM DealerInventory d WHERE d.dealer.id = :dealerId")
    Page<DealerInventory> findByDealerId(@Param("dealerId") Long dealerId, Pageable pageable);
    
    @Query("SELECT d FROM DealerInventory d WHERE d.dealer.id = :dealerId AND d.quantityAvailable > 0")
    List<DealerInventory> findAllByDealerId(@Param("dealerId") Long dealerId);

    @Query("SELECT d FROM DealerInventory d " +
           "WHERE d.dealer.id = :dealerId " +
           "AND (:search IS NULL OR LOWER(d.masterCar.brand) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(d.masterCar.model) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<DealerInventory> searchByDealerId(@Param("dealerId") Long dealerId, @Param("search") String search, Pageable pageable);

    @Query("SELECT COALESCE(SUM(d.quantityAvailable), 0) FROM DealerInventory d WHERE d.dealer.id = :dealerId")
    Long countAvailableByDealerId(@Param("dealerId") Long dealerId);
}
