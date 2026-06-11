package com.fakechitor.currencyexchangerbackend.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateRatesRequest {
    private BigDecimal buyRate;
    private BigDecimal sellRate;
}
