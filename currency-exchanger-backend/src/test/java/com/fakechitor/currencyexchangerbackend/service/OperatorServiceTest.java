package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperatorResponse;
import com.fakechitor.currencyexchangerbackend.dto.UpdateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OperatorServiceTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;

    @InjectMocks OperatorService operatorService;

    private User operator;

    @BeforeEach
    void setUp() {
        operator = new User();
        operator.setId(1L);
        operator.setName("Ирина Демидова");
        operator.setLogin("idemidova");
        operator.setEmail("idemidova@exchange.local");
        operator.setPasswordHash("$2a$10$hash");
        operator.setRole(Role.OPERATOR);
    }

    @Test
    void getAll_noSearch_returnsAll() {
        when(userRepository.findAll()).thenReturn(List.of(operator));

        List<OperatorResponse> result = operatorService.getAll(null, null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getLogin()).isEqualTo("idemidova");
    }

    @Test
    void getAll_emptySearch_returnsAll() {
        when(userRepository.findAll()).thenReturn(List.of(operator));

        List<OperatorResponse> result = operatorService.getAll("name", "");

        assertThat(result).hasSize(1);
        verify(userRepository).findAll();
        verify(userRepository, never()).findAllByNameContainingIgnoreCase(any());
    }

    @Test
    void getAll_searchByName() {
        when(userRepository.findAllByNameContainingIgnoreCase("ирина")).thenReturn(List.of(operator));

        List<OperatorResponse> result = operatorService.getAll("name", "ирина");

        assertThat(result).hasSize(1);
        verify(userRepository).findAllByNameContainingIgnoreCase("ирина");
    }

    @Test
    void getAll_searchByLogin() {
        when(userRepository.findAllByLoginContainingIgnoreCase("idem")).thenReturn(List.of(operator));

        List<OperatorResponse> result = operatorService.getAll("login", "idem");

        assertThat(result).hasSize(1);
        verify(userRepository).findAllByLoginContainingIgnoreCase("idem");
    }

    @Test
    void getAll_searchByEmail() {
        when(userRepository.findAllByEmailContainingIgnoreCase("exchange")).thenReturn(List.of(operator));

        List<OperatorResponse> result = operatorService.getAll("email", "exchange");

        assertThat(result).hasSize(1);
        verify(userRepository).findAllByEmailContainingIgnoreCase("exchange");
    }

    @Test
    void create_success() {
        CreateOperatorRequest req = new CreateOperatorRequest();
        req.setName("Новый Оператор");
        req.setLogin("newop");
        req.setEmail("newop@exchange.local");
        req.setPassword("pass123");
        req.setRole("OPERATOR");

        when(userRepository.existsByLogin("newop")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("$2a$10$hashed");
        when(userRepository.save(any())).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(5L);
            return u;
        });

        OperatorResponse result = operatorService.create(req);

        assertThat(result.getLogin()).isEqualTo("newop");
        assertThat(result.getRole()).isEqualTo("OPERATOR");
    }

    @Test
    void create_duplicateLogin_throws409() {
        CreateOperatorRequest req = new CreateOperatorRequest();
        req.setName("Кто-то");
        req.setLogin("idemidova");
        req.setEmail("other@exchange.local");
        req.setPassword("pass");
        req.setRole("OPERATOR");

        when(userRepository.existsByLogin("idemidova")).thenReturn(true);

        assertThatThrownBy(() -> operatorService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("409");
    }

    @Test
    void updateRole_success() {
        UpdateOperatorRequest req = new UpdateOperatorRequest();
        req.setRole("ADMIN");

        when(userRepository.findById(1L)).thenReturn(Optional.of(operator));
        when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        OperatorResponse result = operatorService.updateRole(1L, req);

        assertThat(result.getRole()).isEqualTo("ADMIN");
    }

    @Test
    void updateRole_notFound_throws404() {
        UpdateOperatorRequest req = new UpdateOperatorRequest();
        req.setRole("ADMIN");

        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> operatorService.updateRole(99L, req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void delete_success() {
        when(userRepository.existsById(1L)).thenReturn(true);

        operatorService.delete(1L);

        verify(userRepository).deleteById(1L);
    }

    @Test
    void delete_notFound_throws404() {
        when(userRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> operatorService.delete(99L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }
}
