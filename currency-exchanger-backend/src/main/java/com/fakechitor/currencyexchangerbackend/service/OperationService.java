package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperationRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperationResponse;
import com.fakechitor.currencyexchangerbackend.entity.Client;
import com.fakechitor.currencyexchangerbackend.entity.Currency;
import com.fakechitor.currencyexchangerbackend.entity.Operation;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.OperationType;
import com.fakechitor.currencyexchangerbackend.repository.ClientRepository;
import com.fakechitor.currencyexchangerbackend.repository.CurrencyRepository;
import com.fakechitor.currencyexchangerbackend.repository.OperationRepository;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OperationService {

    private final OperationRepository operationRepository;
    private final ClientRepository clientRepository;
    private final CurrencyRepository currencyRepository;
    private final UserRepository userRepository;

    @Transactional
    public OperationResponse create(CreateOperationRequest request) {
        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Client not found"));

        Currency currency = currencyRepository.findById(request.getCurrencyCode().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Currency not found"));

        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        User operator = userRepository.findByLogin(login)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Operator not found"));

        OperationType type = OperationType.valueOf(request.getType().toUpperCase());
        BigDecimal rate = type == OperationType.BUY ? currency.getBuyRate() : currency.getSellRate();
        BigDecimal totalRub = request.getAmount().multiply(rate).setScale(2, RoundingMode.HALF_UP);

        Operation operation = new Operation();
        operation.setClient(client);
        operation.setCurrency(currency);
        operation.setOperator(operator);
        operation.setType(type);
        operation.setAmount(request.getAmount());
        operation.setRate(rate);
        operation.setTotalRub(totalRub);
        operation.setDateTime(LocalDateTime.now());

        return new OperationResponse(operationRepository.save(operation));
    }

    public List<OperationResponse> getAll(Long clientId, String type, String currencyCode,
                                          LocalDateTime dateFrom, LocalDateTime dateTo) {
        OperationType operationType = (type != null && !type.isBlank())
                ? OperationType.valueOf(type.toUpperCase())
                : null;

        String code = (currencyCode != null && !currencyCode.isBlank())
                ? currencyCode.toUpperCase()
                : null;

        return operationRepository.findWithFilters(clientId, operationType, code, dateFrom, dateTo)
                .stream()
                .map(OperationResponse::new)
                .toList();
    }

    public String getReceipt(Long id) {
        Operation op = operationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operation not found"));

        String typeLabel = op.getType() == OperationType.BUY ? "Покупка валюты у клиента" : "Продажа валюты клиенту";

        return String.join("\n",
                "Чек операции обмена валюты",
                "ID операции: " + op.getId(),
                "Тип: " + typeLabel,
                "Клиент: " + op.getClient().getFullName(),
                "Паспорт: " + op.getClient().getPassport(),
                "Валюта: " + op.getCurrency().getCode(),
                "Сумма: " + op.getAmount(),
                "Курс: " + op.getRate() + " ₽",
                "Итого: " + op.getTotalRub() + " ₽",
                "Оператор: " + op.getOperator().getName(),
                "Дата: " + op.getDateTime()
        );
    }
}
