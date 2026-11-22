package com.paloma.bitcare.cliente.application.port;

import com.paloma.bitcare.cliente.domain.model.Cliente;


import java.util.List;
import java.util.Optional;

public interface ClienteRepositoryPort {
    List<Cliente> findAll();
    Optional<Cliente> findById(Long id);
    Cliente save(Cliente cliente);
    Optional<Cliente> findByUsuarioEmail(String email);
    void delete(Cliente cliente);

}
