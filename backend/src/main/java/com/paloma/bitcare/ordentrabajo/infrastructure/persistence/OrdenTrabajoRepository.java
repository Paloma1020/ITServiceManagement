package com.paloma.bitcare.ordentrabajo.infrastructure.persistence;

import com.paloma.bitcare.ordentrabajo.application.port.OrdenTrabajoRepositoryPort;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrdenTrabajoRepository extends JpaRepository<OrdenTrabajo, Long>, OrdenTrabajoRepositoryPort {
}
