package com.paloma.bitcare.operacion.application.port;

import com.paloma.bitcare.operacion.domain.model.Operacion;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

public interface OperacionRepositoryPort {
    List<Operacion> findAll();
    Optional<Operacion> findById(Long id);
    Operacion save(Operacion operacion);
    void delete(Operacion operacion);
    List<Operacion> findByEmpleadoUsuarioId(Long usuarioId);
}
