package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.RateHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RateHistoryRepository extends JpaRepository<RateHistory, Long> {

    List<RateHistory> findAllByCurrencyCodeOrderByChangedAtDesc(String currencyCode);

    void deleteAllByCurrencyCode(String currencyCode);
}
