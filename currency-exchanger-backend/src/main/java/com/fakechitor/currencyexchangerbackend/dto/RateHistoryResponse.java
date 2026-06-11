package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.RateHistory;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
public class RateHistoryResponse {
    private final String currencyCode;
    private final BigDecimal buyRate;
    private final BigDecimal sellRate;
    private final String changedAt;

    public RateHistoryResponse(RateHistory rateHistory) {
        this.currencyCode = rateHistory.getCurrency().getCode();
        this.buyRate = rateHistory.getBuyRate();
        this.sellRate = rateHistory.getSellRate();
        this.changedAt = rateHistory.getChangedAt() != null
                ? rateHistory.getChangedAt().toString()
                : null;
    }
}
