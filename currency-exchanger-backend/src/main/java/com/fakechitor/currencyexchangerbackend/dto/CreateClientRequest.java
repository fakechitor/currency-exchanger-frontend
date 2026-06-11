package com.fakechitor.currencyexchangerbackend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateClientRequest {
    private String fullName;
    private String passport;
    private String phone;
}
