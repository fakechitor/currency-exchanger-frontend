package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.Operation;
import com.fakechitor.currencyexchangerbackend.entity.enums.OperationType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface OperationRepository extends JpaRepository<Operation, Long> {

    List<Operation> findAllByClientId(Long clientId);

    List<Operation> findAllByClientIdAndType(Long clientId, OperationType type);

    List<Operation> findAllByClientIdAndCurrencyCode(Long clientId, String currencyCode);

    List<Operation> findAllByClientIdAndTypeAndCurrencyCode(Long clientId, OperationType type, String currencyCode);

    List<Operation> findAllByDateTimeBetween(LocalDateTime from, LocalDateTime to);
}
