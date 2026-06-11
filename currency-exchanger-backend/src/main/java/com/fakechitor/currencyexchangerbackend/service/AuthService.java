package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.LoginRequest;
import com.fakechitor.currencyexchangerbackend.dto.LoginResponse;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import com.fakechitor.currencyexchangerbackend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getLogin(), request.getPassword())
        );

        User user = userRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getLogin());

        String token = jwtService.generateToken(userDetails, Map.of("role", user.getRole().name()));

        return new LoginResponse(token, user.getRole().name(), user.getName());
    }
}
