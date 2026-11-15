package com.paloma.bitcare.cliente.infrastructure.persistence;

import com.paloma.bitcare.cliente.domain.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByUsuarioEmail(String email);
}
