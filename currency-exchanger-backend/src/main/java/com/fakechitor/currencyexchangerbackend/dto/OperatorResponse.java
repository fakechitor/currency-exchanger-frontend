package com.fakechitor.currencyexchangerbackend.dto;

import com.fakechitor.currencyexchangerbackend.entity.User;
import lombok.Getter;

@Getter
public class OperatorResponse {
    private final Long id;
    private final String name;
    private final String login;
    private final String email;
    private final String role;

    public OperatorResponse(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.login = user.getLogin();
        this.email = user.getEmail();
        this.role = user.getRole().name();
    }
}
