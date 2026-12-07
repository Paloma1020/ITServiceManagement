package com.paloma.bitcare.notificacion.application;

import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.notificacion.application.dto.NotificacionDto;
import com.paloma.bitcare.notificacion.application.mapper.NotificacionMapper;
import com.paloma.bitcare.notificacion.application.port.NotificacionRepositoryPort;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificacionService {

    private final NotificacionRepositoryPort notificacionRepositoryPort;
    private final MensajeNotificacion mensajeNotificacion;
    private final NotificacionMapper notificacionMapper;

    // Ver notificaciones
    public List<NotificacionDto> listarNotificaciones(){
        return notificacionRepositoryPort.findAll()
                .stream()
                .map(NotificacionMapper::convertToDTO_Notificacion)
                .collect(Collectors.toList());
    }

    public NotificacionDto verNotificacion(Long idNotificacion){
        Notificacion notificacion = notificacionRepositoryPort.findById(idNotificacion).orElseThrow(()-> new NotFoundException("No se ha encontrado notificación"));
        return NotificacionMapper.convertToDTO_Notificacion(notificacion);
    }

    // Eliminar notificación
    public void eliminarNotificacion(Long idNotificacion){
        Notificacion notificacion = notificacionRepositoryPort.findById(idNotificacion).orElseThrow(()-> new NotFoundException("Notificación no encontraba"));
        notificacionRepositoryPort.delete(notificacion);
    }

    // Crear notificación
    @Transactional
    public NotificacionDto crearNotificacion(OrdenTrabajo orden){
        String mensaje = mensajeNotificacion.generarMensaje(
                orden.getEstado(),
                orden.getDispositivo().getMarca()
        );

        Notificacion notificacion = new Notificacion();

        notificacion.setCliente(orden.getDispositivo().getCliente());
        notificacion.setOrdenTrabajo(orden);
        notificacion.setMensaje(mensaje);
        notificacion.setLeida(false);

        Notificacion notificacionGuardada =
                notificacionRepositoryPort.save(notificacion);
        notificacion.setNumeroNotificacion(
                String.format("OT-%05d", notificacion.getId())
        );
        notificacionGuardada =
                notificacionRepositoryPort.save(notificacionGuardada);

        return notificacionMapper.convertToDTO_Notificacion(notificacionGuardada);
    }

}
