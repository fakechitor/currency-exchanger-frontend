package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.User;
import com.fakechitor.currencyexchangerbackend.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByLogin(String login);

    boolean existsByLogin(String login);

    List<User> findAllByRole(Role role);

    List<User> findAllByNameContainingIgnoreCase(String name);

    List<User> findAllByLoginContainingIgnoreCase(String login);

    List<User> findAllByEmailContainingIgnoreCase(String email);
}
