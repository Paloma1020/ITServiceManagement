package com.paloma.bitcare.notificacion.application.port;


import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;

import java.util.List;
import java.util.Optional;

public interface NotificacionRepositoryPort {
    List<Notificacion> findAll();
    Optional<Notificacion> findById(Long idNotificacion);
    Notificacion save(Notificacion notificacion);
    void delete(Notificacion notificacion);
    List<Notificacion> findByCliente_Id(Long idCliente);
}
