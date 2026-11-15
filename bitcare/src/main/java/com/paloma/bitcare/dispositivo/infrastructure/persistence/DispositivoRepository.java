package com.paloma.bitcare.dispositivo.infrastructure.persistence;

import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {
    Optional<Dispositivo> findByNumSerie(String numSerie);

    List<Dispositivo> findByCliente_Id(Long idCliente);
}
