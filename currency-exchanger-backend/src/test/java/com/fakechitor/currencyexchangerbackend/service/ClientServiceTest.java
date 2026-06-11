package com.fakechitor.currencyexchangerbackend.service;

import com.fakechitor.currencyexchangerbackend.dto.ClientResponse;
import com.fakechitor.currencyexchangerbackend.dto.CreateClientRequest;
import com.fakechitor.currencyexchangerbackend.entity.Client;
import com.fakechitor.currencyexchangerbackend.repository.ClientRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClientServiceTest {

    @Mock ClientRepository clientRepository;

    @InjectMocks ClientService clientService;

    private Client client;

    @BeforeEach
    void setUp() {
        client = new Client();
        client.setId(1L);
        client.setFullName("Иванов Иван Иванович");
        client.setPassport("4510 123456");
        client.setPhone("+7 916 100-01-01");
    }

    @Test
    void getAll_noSearch_returnsAll() {
        when(clientRepository.findAll()).thenReturn(List.of(client));

        List<ClientResponse> result = clientService.getAll(null, null);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getFullName()).isEqualTo("Иванов Иван Иванович");
    }

    @Test
    void getAll_emptySearch_returnsAll() {
        when(clientRepository.findAll()).thenReturn(List.of(client));

        List<ClientResponse> result = clientService.getAll("fullName", "  ");

        assertThat(result).hasSize(1);
        verify(clientRepository).findAll();
        verify(clientRepository, never()).findAllByFullNameContainingIgnoreCase(any());
    }

    @Test
    void getAll_searchByName() {
        when(clientRepository.findAllByFullNameContainingIgnoreCase("иван"))
                .thenReturn(List.of(client));

        List<ClientResponse> result = clientService.getAll("fullName", "иван");

        assertThat(result).hasSize(1);
        verify(clientRepository).findAllByFullNameContainingIgnoreCase("иван");
    }

    @Test
    void getAll_searchByPassport() {
        when(clientRepository.findAllByPassportContaining("4510")).thenReturn(List.of(client));

        List<ClientResponse> result = clientService.getAll("passport", "4510");

        assertThat(result).hasSize(1);
        verify(clientRepository).findAllByPassportContaining("4510");
    }

    @Test
    void getAll_searchByPhone() {
        when(clientRepository.findAllByPhoneContaining("916")).thenReturn(List.of(client));

        List<ClientResponse> result = clientService.getAll("phone", "916");

        assertThat(result).hasSize(1);
        verify(clientRepository).findAllByPhoneContaining("916");
    }

    @Test
    void create_success() {
        CreateClientRequest req = new CreateClientRequest();
        req.setFullName(" Петров Пётр  ");
        req.setPassport(" 4511 999999 ");
        req.setPhone("+7 900 000-00-00");

        when(clientRepository.existsByPassport("4511 999999")).thenReturn(false);
        when(clientRepository.save(any())).thenAnswer(inv -> {
            Client c = inv.getArgument(0);
            c.setId(2L);
            return c;
        });

        ClientResponse result = clientService.create(req);

        assertThat(result.getFullName()).isEqualTo("Петров Пётр");
        assertThat(result.getPassport()).isEqualTo("4511 999999");
    }

    @Test
    void create_duplicatePassport_throws409() {
        CreateClientRequest req = new CreateClientRequest();
        req.setFullName("Кто-то");
        req.setPassport("4510 123456");
        req.setPhone("+7 900 000-00-00");

        when(clientRepository.existsByPassport("4510 123456")).thenReturn(true);

        assertThatThrownBy(() -> clientService.create(req))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("409");
    }
}
