package com.fakechitor.currencyexchangerbackend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateCurrencyRequest {
    private String code;
    private String name;
}
