package com.paloma.bitcare.repository;

import com.paloma.bitcare.models.Dispositivo;
import com.paloma.bitcare.models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {
    Optional<Dispositivo> findByNumSerie(String numSerie);
}
