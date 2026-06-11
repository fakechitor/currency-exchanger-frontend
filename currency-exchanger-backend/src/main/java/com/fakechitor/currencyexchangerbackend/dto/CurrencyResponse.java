package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.Currency;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
public class CurrencyResponse {
    private final String code;
    private final String name;
    private final BigDecimal buyRate;
    private final BigDecimal sellRate;
    private final LocalDateTime updatedAt;

    public CurrencyResponse(Currency currency) {
        this.code = currency.getCode();
        this.name = currency.getName();
        this.buyRate = currency.getBuyRate();
        this.sellRate = currency.getSellRate();
        this.updatedAt = currency.getUpdatedAt();
    }
}
