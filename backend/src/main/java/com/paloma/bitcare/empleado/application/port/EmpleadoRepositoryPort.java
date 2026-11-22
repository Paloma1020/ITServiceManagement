package com.paloma.bitcare.empleado.application.port;

import com.paloma.bitcare.empleado.domain.model.Empleado;

import java.util.List;
import java.util.Optional;

public interface EmpleadoRepositoryPort {
    List<Empleado> findAll();
    Optional<Empleado> findById(Long id);
    Empleado save(Empleado empleado);
    Optional<Empleado> findByUsuarioEmail(String email);
    void delete(Empleado empleado);
}
