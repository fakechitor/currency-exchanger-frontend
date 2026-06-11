package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.LoginRequest;
import com.fakechitor.currencyexchangerbackend.dto.LoginResponse;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import com.fakechitor.currencyexchangerbackend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock AuthenticationManager authenticationManager;
    @Mock UserRepository userRepository;
    @Mock UserDetailsService userDetailsService;
    @Mock JwtService jwtService;

    @InjectMocks AuthService authService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setLogin("admin");
        user.setName("Администратор");
        user.setPasswordHash("$2a$10$hash");
        user.setRole(Role.ADMIN);
    }

    @Test
    void login_success() {
        LoginRequest req = new LoginRequest();
        req.setLogin("admin");
        req.setPassword("admin123");

        UserDetails userDetails = mock(UserDetails.class);

        when(userRepository.findByLogin("admin")).thenReturn(Optional.of(user));
        when(userDetailsService.loadUserByUsername("admin")).thenReturn(userDetails);
        when(jwtService.generateToken(eq(userDetails), any(Map.class))).thenReturn("jwt-token");

        LoginResponse result = authService.login(req);

        assertThat(result.getToken()).isEqualTo("jwt-token");
        assertThat(result.getRole()).isEqualTo("ADMIN");
        assertThat(result.getName()).isEqualTo("Администратор");
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }

    @Test
    void login_badCredentials_throws() {
        LoginRequest req = new LoginRequest();
        req.setLogin("admin");
        req.setPassword("wrongpassword");

        doThrow(new BadCredentialsException("Bad credentials"))
                .when(authenticationManager).authenticate(any());

        assertThatThrownBy(() -> authService.login(req))
                .isInstanceOf(BadCredentialsException.class);
    }
}
