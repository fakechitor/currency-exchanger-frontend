package com.fakechitor.currencyexchangerbackend.config;

import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.existsByLogin("admin")) {
            return;
        }

        User admin = new User();
        admin.setLogin("admin");
        admin.setPasswordHash(passwordEncoder.encode("admin123"));
        admin.setName("Администратор");
        admin.setEmail("admin@exchange.local");
        admin.setRole(Role.ADMIN);

        userRepository.save(admin);
    }
}
