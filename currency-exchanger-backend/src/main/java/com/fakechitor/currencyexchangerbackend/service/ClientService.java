package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.ClientResponse;
import com.fakechitor.currencyexchangerbackend.dto.CreateClientRequest;
import com.fakechitor.currencyexchangerbackend.entity.Client;
import com.fakechitor.currencyexchangerbackend.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;

    public List<ClientResponse> getAll(String by, String search) {
        if (search == null || search.isBlank()) {
            return clientRepository.findAll().stream().map(ClientResponse::new).toList();
        }

        List<Client> result = switch (by == null ? "fullName" : by) {
            case "passport" -> clientRepository.findAllByPassportContaining(search);
            case "phone"    -> clientRepository.findAllByPhoneContaining(search);
            default         -> clientRepository.findAllByFullNameContainingIgnoreCase(search);
        };

        return result.stream().map(ClientResponse::new).toList();
    }

    @Transactional
    public ClientResponse create(CreateClientRequest request) {
        if (clientRepository.existsByPassport(request.getPassport().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Client with this passport already exists");
        }

        Client client = new Client();
        client.setFullName(request.getFullName().trim());
        client.setPassport(request.getPassport().trim());
        client.setPhone(request.getPhone().trim());

        return new ClientResponse(clientRepository.save(client));
    }
}
