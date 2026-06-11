package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.CreateCurrencyRequest;
import com.fakechitor.currencyexchangerbackend.dto.CurrencyResponse;
import com.fakechitor.currencyexchangerbackend.dto.RateHistoryResponse;
import com.fakechitor.currencyexchangerbackend.dto.UpdateRatesRequest;
import com.fakechitor.currencyexchangerbackend.entity.Currency;
import com.fakechitor.currencyexchangerbackend.entity.RateHistory;
import com.fakechitor.currencyexchangerbackend.repository.CurrencyRepository;
import com.fakechitor.currencyexchangerbackend.repository.RateHistoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CurrencyServiceTest {

    @Mock CurrencyRepository currencyRepository;
    @Mock RateHistoryRepository rateHistoryRepository;

    @InjectMocks CurrencyService currencyService;

    private Currency usd;

    @BeforeEach
    void setUp() {
        usd = new Currency();
        usd.setCode("USD");
        usd.setName("Доллар США");
        usd.setBuyRate(new BigDecimal("89.40"));
        usd.setSellRate(new BigDecimal("91.20"));
        usd.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    void getAll_returnsMappedList() {
        when(currencyRepository.findAll()).thenReturn(List.of(usd));

        List<CurrencyResponse> result = currencyService.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCode()).isEqualTo("USD");
        assertThat(result.get(0).getBuyRate()).isEqualByComparingTo("89.40");
    }

    @Test
    void create_success() {
        CreateCurrencyRequest req = new CreateCurrencyRequest();
        req.setCode("eur");
        req.setName("Евро");

        when(currencyRepository.existsByCode("EUR")).thenReturn(false);
        when(currencyRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        CurrencyResponse result = currencyService.create(req);

        assertThat(result.getCode()).isEqualTo("EUR");
        assertThat(result.getName()).isEqualTo("Евро");
    }

    @Test
    void create_duplicateCode_throws409() {
        CreateCurrencyRequest req = new CreateCurrencyRequest();
        req.setCode("USD");
        req.setName("Доллар");

        when(currencyRepository.existsByCode("USD")).thenReturn(true);

        assertThatThrownBy(() -> currencyService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("409");
    }

    @Test
    void delete_success() {
        when(currencyRepository.existsByCode("USD")).thenReturn(true);

        currencyService.delete("USD");

        verify(rateHistoryRepository).deleteAllByCurrencyCode("USD");
        verify(currencyRepository).deleteById("USD");
    }

    @Test
    void delete_notFound_throws404() {
        when(currencyRepository.existsByCode("XXX")).thenReturn(false);

        assertThatThrownBy(() -> currencyService.delete("XXX"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void updateRates_success() {
        UpdateRatesRequest req = new UpdateRatesRequest();
        req.setBuyRate(new BigDecimal("90.00"));
        req.setSellRate(new BigDecimal("92.00"));

        when(currencyRepository.findById("USD")).thenReturn(Optional.of(usd));
        when(rateHistoryRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(currencyRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        CurrencyResponse result = currencyService.updateRates("USD", req);

        assertThat(result.getBuyRate()).isEqualByComparingTo("90.00");
        assertThat(result.getSellRate()).isEqualByComparingTo("92.00");
        verify(rateHistoryRepository).save(any(RateHistory.class));
    }

    @Test
    void updateRates_notFound_throws404() {
        when(currencyRepository.findById("XXX")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> currencyService.updateRates("XXX", new UpdateRatesRequest()))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void getRateHistory_success() {
        RateHistory history = new RateHistory();
        history.setId(1L);
        history.setCurrency(usd);
        history.setBuyRate(new BigDecimal("88.00"));
        history.setSellRate(new BigDecimal("90.00"));
        history.setChangedAt(LocalDateTime.now());

        when(currencyRepository.existsByCode("USD")).thenReturn(true);
        when(rateHistoryRepository.findAllByCurrencyCodeOrderByChangedAtDesc("USD"))
                .thenReturn(List.of(history));

        List<RateHistoryResponse> result = currencyService.getRateHistory("USD");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getBuyRate()).isEqualByComparingTo("88.00");
    }

    @Test
    void getRateHistory_currencyNotFound_throws404() {
        when(currencyRepository.existsByCode("XXX")).thenReturn(false);

        assertThatThrownBy(() -> currencyService.getRateHistory("XXX"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }
}
