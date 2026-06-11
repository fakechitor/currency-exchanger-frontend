package com.fakechitor.currencyexchangerbackend.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CreateOperationRequest {
    private Long clientId;
    private String currencyCode;
    private String type;
    private BigDecimal amount;
}
