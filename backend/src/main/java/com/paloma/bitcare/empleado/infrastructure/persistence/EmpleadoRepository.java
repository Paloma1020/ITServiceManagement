package com.paloma.bitcare.empleado.infrastructure.persistence;

import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmpleadoRepository extends JpaRepository<Empleado, Long>, EmpleadoRepositoryPort {
}
