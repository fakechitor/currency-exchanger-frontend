package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.Operation;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
public class OperationResponse {
    private final Long id;
    private final Long clientId;
    private final String clientName;
    private final String currencyCode;
    private final String operatorName;
    private final String type;
    private final BigDecimal amount;
    private final BigDecimal rate;
    private final BigDecimal totalRub;
    private final String dateTime;

    public OperationResponse(Operation op) {
        this.id = op.getId();
        this.clientId = op.getClient().getId();
        this.clientName = op.getClient().getFullName();
        this.currencyCode = op.getCurrency().getCode();
        this.operatorName = op.getOperator().getName();
        this.type = op.getType().name();
        this.amount = op.getAmount();
        this.rate = op.getRate();
        this.totalRub = op.getTotalRub();
        this.dateTime = op.getDateTime() != null ? op.getDateTime().toString() : null;
    }
}
