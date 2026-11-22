package com.paloma.bitcare.operacion.infrastructure.persistence;

import com.paloma.bitcare.operacion.application.port.OperacionRepositoryPort;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OperacionRepository extends JpaRepository<Operacion, Long>, OperacionRepositoryPort {
}
