package com.fakechitor.currencyexchangerbackend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateOperatorRequest {
    private String name;
    private String login;
    private String email;
    private String password;
    private String role;
}
