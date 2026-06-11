package com.fakechitor.currencyexchangerbackend.controller;

import com.fakechitor.currencyexchangerbackend.dto.*;
import com.fakechitor.currencyexchangerbackend.service.CurrencyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/currencies")
@RequiredArgsConstructor
public class CurrencyController {

    private final CurrencyService currencyService;

    @GetMapping
    public ResponseEntity<List<CurrencyResponse>> getAll() {
        return ResponseEntity.ok(currencyService.getAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CurrencyResponse> create(@RequestBody CreateCurrencyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(currencyService.create(request));
    }

    @DeleteMapping("/{code}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable String code) {
        currencyService.delete(code);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{code}/rates")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CurrencyResponse> updateRates(@PathVariable String code,
                                                        @RequestBody UpdateRatesRequest request) {
        return ResponseEntity.ok(currencyService.updateRates(code, request));
    }

    @GetMapping("/{code}/rates/history")
    public ResponseEntity<List<RateHistoryResponse>> getRateHistory(@PathVariable String code) {
        return ResponseEntity.ok(currencyService.getRateHistory(code));
    }
}
