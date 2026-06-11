package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.CreateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.dto.OperatorResponse;
import com.fakechitor.currencyexchangerbackend.dto.UpdateOperatorRequest;
import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import com.fakechitor.currencyexchangerbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OperatorService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<OperatorResponse> getAll(String by, String search) {
        if (search == null || search.isBlank()) {
            return userRepository.findAll().stream().map(OperatorResponse::new).toList();
        }

        List<User> result = switch (by == null ? "name" : by) {
            case "login" -> userRepository.findAllByLoginContainingIgnoreCase(search);
            case "email" -> userRepository.findAllByEmailContainingIgnoreCase(search);
            default      -> userRepository.findAllByNameContainingIgnoreCase(search);
        };

        return result.stream().map(OperatorResponse::new).toList();
    }

    @Transactional
    public OperatorResponse create(CreateOperatorRequest request) {
        if (userRepository.existsByLogin(request.getLogin().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Login already taken: " + request.getLogin());
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setLogin(request.getLogin().trim());
        user.setEmail(request.getEmail().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.valueOf(request.getRole().toUpperCase()));

        return new OperatorResponse(userRepository.save(user));
    }

    @Transactional
    public OperatorResponse updateRole(Long id, UpdateOperatorRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operator not found: " + id));

        user.setRole(Role.valueOf(request.getRole().toUpperCase()));
        return new OperatorResponse(userRepository.save(user));
    }

    @Transactional
    public void delete(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Operator not found: " + id);
        }
        userRepository.deleteById(id);
    }
}
