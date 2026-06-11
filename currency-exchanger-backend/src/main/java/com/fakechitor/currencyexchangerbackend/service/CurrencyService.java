package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.*;
import com.fakechitor.currencyexchangerbackend.entity.Currency;
import com.fakechitor.currencyexchangerbackend.entity.RateHistory;
import com.fakechitor.currencyexchangerbackend.repository.CurrencyRepository;
import com.fakechitor.currencyexchangerbackend.repository.RateHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CurrencyService {

    private final CurrencyRepository currencyRepository;
    private final RateHistoryRepository rateHistoryRepository;

    public List<CurrencyResponse> getAll() {
        return currencyRepository.findAll().stream()
                .map(CurrencyResponse::new)
                .toList();
    }

    @Transactional
    public CurrencyResponse create(CreateCurrencyRequest request) {
        String code = request.getCode().trim().toUpperCase();

        if (currencyRepository.existsByCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Currency already exists: " + code);
        }

        Currency currency = new Currency();
        currency.setCode(code);
        currency.setName(request.getName().trim());
        currency.setBuyRate(java.math.BigDecimal.ZERO);
        currency.setSellRate(java.math.BigDecimal.ZERO);
        currency.setUpdatedAt(LocalDateTime.now());

        return new CurrencyResponse(currencyRepository.save(currency));
    }

    @Transactional
    public void delete(String code) {
        String upperCode = code.toUpperCase();
        if (!currencyRepository.existsByCode(upperCode)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Currency not found: " + code);
        }
        rateHistoryRepository.deleteAllByCurrencyCode(upperCode);
        currencyRepository.deleteById(upperCode);
    }

    @Transactional
    public CurrencyResponse updateRates(String code, UpdateRatesRequest request) {
        Currency currency = currencyRepository.findById(code.toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Currency not found: " + code));

        RateHistory history = new RateHistory();
        history.setCurrency(currency);
        history.setBuyRate(currency.getBuyRate());
        history.setSellRate(currency.getSellRate());
        history.setChangedAt(LocalDateTime.now());
        rateHistoryRepository.save(history);

        currency.setBuyRate(request.getBuyRate());
        currency.setSellRate(request.getSellRate());
        currency.setUpdatedAt(LocalDateTime.now());

        return new CurrencyResponse(currencyRepository.save(currency));
    }

    public List<RateHistoryResponse> getRateHistory(String code) {
        if (!currencyRepository.existsByCode(code.toUpperCase())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Currency not found: " + code);
        }
        return rateHistoryRepository.findAllByCurrencyCodeOrderByChangedAtDesc(code.toUpperCase()).stream()
                .map(RateHistoryResponse::new)
                .toList();
    }
}
