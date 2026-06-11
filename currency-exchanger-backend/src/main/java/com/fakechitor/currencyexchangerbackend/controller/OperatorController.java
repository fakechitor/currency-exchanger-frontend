package com.fakechitor.currencyexchangerbackend.controller;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperatorResponse;
import com.fakechitor.currencyexchangerbackend.dto.UpdateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.service.OperatorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/operators")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class OperatorController {

    private final OperatorService operatorService;

    @GetMapping
    public ResponseEntity<List<OperatorResponse>> getAll(
            @RequestParam(required = false) String by,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(operatorService.getAll(by, search));
    }

    @PostMapping
    public ResponseEntity<OperatorResponse> create(@RequestBody CreateOperatorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(operatorService.create(request));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<OperatorResponse> updateRole(@PathVariable Long id,
                                                       @RequestBody UpdateOperatorRequest request) {
        return ResponseEntity.ok(operatorService.updateRole(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        operatorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
