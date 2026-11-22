package com.paloma.bitcare.dispositivo.application.port;

import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;

import java.util.List;
import java.util.Optional;

public interface DispositivoRepositoryPort {
    Optional<Dispositivo> findByNumSerie(String numSerie);

    List<Dispositivo> findByCliente_Id(Long idCliente);

    List<Dispositivo> findAll();

    Optional<Dispositivo> findById(Long id);

    Dispositivo save(Dispositivo dispositivo);

    void deleteById(Long id);
}
