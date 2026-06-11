package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.RateHistory;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
public class RateHistoryResponse {
    private final String currencyCode;
    private final BigDecimal buyRate;
    private final BigDecimal sellRate;
    private final LocalDateTime changedAt;

    public RateHistoryResponse(RateHistory rateHistory) {
        this.currencyCode = rateHistory.getCurrency().getCode();
        this.buyRate = rateHistory.getBuyRate();
        this.sellRate = rateHistory.getSellRate();
        this.changedAt = rateHistory.getChangedAt();
    }
}
