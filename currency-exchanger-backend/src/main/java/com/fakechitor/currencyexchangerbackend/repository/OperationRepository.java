package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.Operation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface OperationRepository extends JpaRepository<Operation, Long>, JpaSpecificationExecutor<Operation> {

    @Query("SELECT COALESCE(SUM(o.amount), 0) FROM Operation o WHERE o.client.id = :clientId AND o.dateTime >= :from AND o.dateTime < :to")
    BigDecimal sumAmountByClientToday(@Param("clientId") Long clientId, @Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
