package com.dms.repository;

import com.dms.entity.MasterCar;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MasterCarRepository extends JpaRepository<MasterCar, Long> {

    @Query("SELECT m FROM MasterCar m WHERE m.isDeleted = false AND " +
           "(:search IS NULL OR " +
           "LOWER(m.brand) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.model) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.variant) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<MasterCar> searchMasterCarsPaginated(@Param("search") String search, Pageable pageable);

    @Query("SELECT m FROM MasterCar m WHERE m.isDeleted = false")
    List<MasterCar> findAllActive();
}
