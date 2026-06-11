package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.Client;
import lombok.Getter;

@Getter
public class ClientResponse {
    private final Long id;
    private final String fullName;
    private final String passport;
    private final String phone;

    public ClientResponse(Client client) {
        this.id = client.getId();
        this.fullName = client.getFullName();
        this.passport = client.getPassport();
        this.phone = client.getPhone();
    }
}
