package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.Operation;
import com.fakechitor.currencyexchangerbackend.entity.enums.OperationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OperationRepository extends JpaRepository<Operation, Long> {

    @Query("SELECT o FROM Operation o WHERE " +
           "(:clientId IS NULL OR o.client.id = :clientId) AND " +
           "(:type IS NULL OR o.type = :type) AND " +
           "(:currencyCode IS NULL OR o.currency.code = :currencyCode) AND " +
           "(:dateFrom IS NULL OR o.dateTime >= :dateFrom) AND " +
           "(:dateTo IS NULL OR o.dateTime <= :dateTo) " +
           "ORDER BY o.dateTime DESC")
    List<Operation> findWithFilters(
            @Param("clientId") Long clientId,
            @Param("type") OperationType type,
            @Param("currencyCode") String currencyCode,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo
    );
}
