package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperationRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperationResponse;
import com.fakechitor.currencyexchangerbackend.entity.Client;
import com.fakechitor.currencyexchangerbackend.entity.Currency;
import com.fakechitor.currencyexchangerbackend.entity.Operation;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.OperationType;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import com.fakechitor.currencyexchangerbackend.repository.ClientRepository;
import com.fakechitor.currencyexchangerbackend.repository.CurrencyRepository;
import com.fakechitor.currencyexchangerbackend.repository.OperationRepository;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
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
class OperationServiceTest {

    @Mock OperationRepository operationRepository;
    @Mock ClientRepository clientRepository;
    @Mock CurrencyRepository currencyRepository;
    @Mock UserRepository userRepository;

    @InjectMocks OperationService operationService;

    private Client client;
    private Currency currency;
    private User operator;

    @BeforeEach
    void setUp() {
        client = new Client();
        client.setId(1L);
        client.setFullName("Иван Иванов");
        client.setPassport("4510 123456");
        client.setPhone("+7 916 000-00-00");

        currency = new Currency();
        currency.setCode("USD");
        currency.setName("Доллар США");
        currency.setBuyRate(new BigDecimal("89.40"));
        currency.setSellRate(new BigDecimal("91.20"));
        currency.setUpdatedAt(LocalDateTime.now());

        operator = new User();
        operator.setId(2L);
        operator.setLogin("idemidova");
        operator.setName("Ирина Демидова");
        operator.setRole(Role.OPERATOR);
    }

    private void mockSecurityContext() {
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("idemidova");
        SecurityContext ctx = mock(SecurityContext.class);
        when(ctx.getAuthentication()).thenReturn(auth);
        SecurityContextHolder.setContext(ctx);
    }

    @Test
    void create_success() {
        mockSecurityContext();
        CreateOperationRequest req = new CreateOperationRequest();
        req.setClientId(1L);
        req.setCurrencyCode("usd");
        req.setType("buy");
        req.setAmount(new BigDecimal("100"));

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(currencyRepository.findById("USD")).thenReturn(Optional.of(currency));
        when(userRepository.findByLogin("idemidova")).thenReturn(Optional.of(operator));
        when(operationRepository.sumAmountByClientToday(eq(1L), any(), any()))
                .thenReturn(BigDecimal.ZERO);

        Operation saved = new Operation();
        saved.setId(10L);
        saved.setClient(client);
        saved.setCurrency(currency);
        saved.setOperator(operator);
        saved.setType(OperationType.BUY);
        saved.setAmount(req.getAmount());
        saved.setRate(currency.getBuyRate());
        saved.setTotalRub(req.getAmount().multiply(currency.getBuyRate()));
        saved.setDateTime(LocalDateTime.now());
        when(operationRepository.save(any())).thenReturn(saved);

        OperationResponse result = operationService.create(req);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(10L);
        verify(operationRepository).save(any(Operation.class));
    }

    @Test
    void create_clientNotFound_throws404() {
        CreateOperationRequest req = new CreateOperationRequest();
        req.setClientId(99L);
        req.setCurrencyCode("USD");
        req.setType("BUY");
        req.setAmount(BigDecimal.TEN);

        when(clientRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> operationService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void create_currencyNotFound_throws404() {
        CreateOperationRequest req = new CreateOperationRequest();
        req.setClientId(1L);
        req.setCurrencyCode("XXX");
        req.setType("BUY");
        req.setAmount(BigDecimal.TEN);

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(currencyRepository.findById("XXX")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> operationService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void create_dailyLimitExceeded_throws422() {
        mockSecurityContext();
        CreateOperationRequest req = new CreateOperationRequest();
        req.setClientId(1L);
        req.setCurrencyCode("usd");
        req.setType("buy");
        req.setAmount(new BigDecimal("100"));

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(currencyRepository.findById("USD")).thenReturn(Optional.of(currency));
        when(userRepository.findByLogin("idemidova")).thenReturn(Optional.of(operator));
        when(operationRepository.sumAmountByClientToday(eq(1L), any(), any()))
                .thenReturn(new BigDecimal("950"));

        assertThatThrownBy(() -> operationService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("422");
    }

    @Test
    void create_exactlyAtLimit_throws422() {
        mockSecurityContext();
        CreateOperationRequest req = new CreateOperationRequest();
        req.setClientId(1L);
        req.setCurrencyCode("usd");
        req.setType("buy");
        req.setAmount(new BigDecimal("1"));

        when(clientRepository.findById(1L)).thenReturn(Optional.of(client));
        when(currencyRepository.findById("USD")).thenReturn(Optional.of(currency));
        when(userRepository.findByLogin("idemidova")).thenReturn(Optional.of(operator));
        when(operationRepository.sumAmountByClientToday(eq(1L), any(), any()))
                .thenReturn(new BigDecimal("1000"));

        assertThatThrownBy(() -> operationService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("422");
    }

    @Test
    void getAll_noFilters_callsRepository() {
        when(operationRepository.findAll(any(Specification.class), any(Sort.class)))
                .thenReturn(List.of());

        List<OperationResponse> result = operationService.getAll(null, null, null, null, null);

        assertThat(result).isEmpty();
        verify(operationRepository).findAll(any(Specification.class), any(Sort.class));
    }

    @Test
    void getReceipt_success() {
        Operation op = new Operation();
        op.setId(5L);
        op.setClient(client);
        op.setCurrency(currency);
        op.setOperator(operator);
        op.setType(OperationType.BUY);
        op.setAmount(new BigDecimal("100"));
        op.setRate(currency.getBuyRate());
        op.setTotalRub(new BigDecimal("8940.00"));
        op.setDateTime(LocalDateTime.now());

        when(operationRepository.findById(5L)).thenReturn(Optional.of(op));

        String receipt = operationService.getReceipt(5L);

        assertThat(receipt).contains("ID операции: 5");
        assertThat(receipt).contains("Валюта: USD");
        assertThat(receipt).contains("Покупка");
    }

    @Test
    void getReceipt_notFound_throws404() {
        when(operationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> operationService.getReceipt(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }
}
