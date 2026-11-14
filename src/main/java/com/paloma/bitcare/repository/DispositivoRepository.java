package com.paloma.bitcare.repository;

import com.paloma.bitcare.models.Dispositivo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {
    Optional<Dispositivo> findByNumSerie(String numSerie);

    List<Dispositivo> findByCliente_Id(Long idCliente);
}
