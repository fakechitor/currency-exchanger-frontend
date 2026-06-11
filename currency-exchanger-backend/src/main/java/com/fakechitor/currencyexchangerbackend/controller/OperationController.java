package com.fakechitor.currencyexchangerbackend.controller;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperationRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperationResponse;
import com.fakechitor.currencyexchangerbackend.service.OperationService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/operations")
@RequiredArgsConstructor
public class OperationController {

    private final OperationService operationService;

    @PostMapping
    public ResponseEntity<OperationResponse> create(@RequestBody CreateOperationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(operationService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<OperationResponse>> getAll(
            @RequestParam(required = false) Long clientId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String currencyCode,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime dateTo) {
        return ResponseEntity.ok(operationService.getAll(clientId, type, currencyCode, dateFrom, dateTo));
    }

    @GetMapping("/{id}/receipt")
    public ResponseEntity<byte[]> getReceipt(@PathVariable Long id) {
        String text = operationService.getReceipt(id);
        byte[] bytes = text.getBytes(java.nio.charset.StandardCharsets.UTF_8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "receipt-" + id + ".txt");

        return ResponseEntity.ok().headers(headers).body(bytes);
    }
}
