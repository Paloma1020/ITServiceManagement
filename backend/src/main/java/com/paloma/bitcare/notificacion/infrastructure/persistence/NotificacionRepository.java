package com.paloma.bitcare.notificacion.infrastructure.persistence;

import com.paloma.bitcare.notificacion.application.port.NotificacionRepositoryPort;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificacionRepository extends JpaRepository<Notificacion, Long>, NotificacionRepositoryPort {
}
