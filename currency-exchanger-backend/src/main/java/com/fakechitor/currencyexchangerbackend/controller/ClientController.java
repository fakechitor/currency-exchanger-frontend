package com.fakechitor.currencyexchangerbackend.controller;

import com.fakechitor.currencyexchangerbackend.dto.ClientResponse;
import com.fakechitor.currencyexchangerbackend.dto.CreateClientRequest;
import com.fakechitor.currencyexchangerbackend.service.ClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    public ResponseEntity<List<ClientResponse>> getAll(
            @RequestParam(required = false) String by,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(clientService.getAll(by, search));
    }

    @PostMapping
    public ResponseEntity<ClientResponse> create(@RequestBody CreateClientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clientService.create(request));
    }
}
