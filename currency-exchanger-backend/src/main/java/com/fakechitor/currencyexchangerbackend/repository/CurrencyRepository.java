package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.Currency;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CurrencyRepository extends JpaRepository<Currency, String> {

    boolean existsByCode(String code);
}
