package com.fakechitor.currencyexchangerbackend.config;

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
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final CurrencyRepository currencyRepository;
    private final OperationRepository operationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.login}")
    private String adminLogin;

    @Value("${admin.password}")
    private String adminPassword;

    @Value("${admin.name}")
    private String adminName;

    @Value("${admin.email}")
    private String adminEmail;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAdmin();
        List<User> operators = seedOperators();
        List<Client> clients = seedClients();
        seedOperations(clients, operators);
    }

    private void seedAdmin() {
        if (userRepository.existsByLogin(adminLogin)) return;

        User admin = new User();
        admin.setLogin(adminLogin);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setName(adminName);
        admin.setEmail(adminEmail);
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
    }

    private List<User> seedOperators() {
        List<User> existing = userRepository.findAllByRole(Role.OPERATOR);
        if (!existing.isEmpty()) return existing;

        record OperatorData(String name, String login, String email, String password) {}

        return List.of(
                new OperatorData("Ирина Демидова", "idemidova", "idemidova@exchange.local", "operator123"),
                new OperatorData("Михаил Серов", "mserov", "mserov@exchange.local", "operator456"),
                new OperatorData("Анна Козлова", "akozlova", "akozlova@exchange.local", "operator789"),
                new OperatorData("Дмитрий Фёдоров", "dfedorov", "dfedorov@exchange.local", "operator321")
        ).stream().map(d -> {
            User u = new User();
            u.setName(d.name());
            u.setLogin(d.login());
            u.setEmail(d.email());
            u.setPasswordHash(passwordEncoder.encode(d.password()));
            u.setRole(Role.OPERATOR);
            return userRepository.save(u);
        }).toList();
    }

    private List<Client> seedClients() {
        if (clientRepository.count() > 0) return clientRepository.findAll();

        record ClientData(String fullName, String passport, String phone) {}

        return List.of(
                new ClientData("Иванов Иван Иванович",         "4510 123456", "+7 916 100-01-01"),
                new ClientData("Петрова Светлана Олеговна",    "4511 234567", "+7 916 200-02-02"),
                new ClientData("Сидоров Алексей Владимирович", "4512 345678", "+7 916 300-03-03"),
                new ClientData("Кузнецова Мария Павловна",     "4513 456789", "+7 916 400-04-04"),
                new ClientData("Николаев Сергей Анатольевич",  "4514 567890", "+7 916 500-05-05")
        ).stream().map(d -> {
            Client c = new Client();
            c.setFullName(d.fullName());
            c.setPassport(d.passport());
            c.setPhone(d.phone());
            return clientRepository.save(c);
        }).toList();
    }

    private void seedOperations(List<Client> clients, List<User> operators) {
        if (operationRepository.count() > 0) return;
        if (clients.isEmpty() || operators.isEmpty()) return;

        Currency usd = currencyRepository.findById("USD").orElse(null);
        Currency eur = currencyRepository.findById("EUR").orElse(null);
        Currency cny = currencyRepository.findById("CNY").orElse(null);
        Currency gbp = currencyRepository.findById("GBP").orElse(null);

        if (usd == null || eur == null) return;

        Currency safeCny = cny != null ? cny : usd;
        Currency safeGbp = gbp != null ? gbp : usd;

        record OpSeed(int clientIdx, Currency currency, int operatorIdx, OperationType type, String amount, int daysAgo) {}

        List<OpSeed> seeds = List.of(
                new OpSeed(0, usd,     0, OperationType.BUY,  "200", 0),
                new OpSeed(0, eur,     1, OperationType.SELL, "150", 1),
                new OpSeed(1, usd,     0, OperationType.BUY,  "500", 1),
                new OpSeed(1, safeCny, 2, OperationType.SELL, "300", 2),
                new OpSeed(2, eur,     1, OperationType.BUY,  "100", 2),
                new OpSeed(2, safeGbp, 0, OperationType.SELL, "80",  3),
                new OpSeed(3, usd,     3, OperationType.BUY,  "250", 3),
                new OpSeed(3, eur,     0, OperationType.BUY,  "180", 4),
                new OpSeed(4, safeCny, 1, OperationType.SELL, "400", 4),
                new OpSeed(4, usd,     2, OperationType.BUY,  "120", 5)
        );

        seeds.forEach(s -> {
            BigDecimal amount = new BigDecimal(s.amount());
            BigDecimal rate = s.type() == OperationType.BUY
                    ? s.currency().getBuyRate()
                    : s.currency().getSellRate();

            Operation op = new Operation();
            op.setClient(clients.get(s.clientIdx()));
            op.setCurrency(s.currency());
            op.setOperator(operators.get(s.operatorIdx() % operators.size()));
            op.setType(s.type());
            op.setAmount(amount);
            op.setRate(rate);
            op.setTotalRub(amount.multiply(rate).setScale(2, RoundingMode.HALF_UP));
            op.setDateTime(LocalDateTime.now().minusDays(s.daysAgo()).minusHours(s.daysAgo() * 2L));
            operationRepository.save(op);
        });
    }
}
