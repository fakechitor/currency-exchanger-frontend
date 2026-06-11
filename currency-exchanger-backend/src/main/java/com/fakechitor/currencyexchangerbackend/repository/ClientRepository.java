package com.fakechitor.currencyexchangerbackend.repository;

import com.fakechitor.currencyexchangerbackend.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClientRepository extends JpaRepository<Client, Long> {

    boolean existsByPassport(String passport);

    List<Client> findAllByFullNameContainingIgnoreCase(String fullName);

    List<Client> findAllByPassportContaining(String passport);

    List<Client> findAllByPhoneContaining(String phone);
}
