package com.paloma.bitcare.repository;

import com.paloma.bitcare.models.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
}
