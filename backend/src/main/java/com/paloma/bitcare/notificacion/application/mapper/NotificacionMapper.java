package com.paloma.bitcare.notificacion.application.mapper;

import com.paloma.bitcare.notificacion.application.dto.NotificacionDto;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;

public class NotificacionMapper {

    public static NotificacionDto convertToDTO_Notificacion(Notificacion notificacion){
        if(notificacion == null){
            return null;
        }
        NotificacionDto dto = new NotificacionDto();

        dto.setId(notificacion.getId());
        dto.setNumeroNotificacion(notificacion.getNumeroNotificacion());
        dto.setFecha(notificacion.getFecha());
        dto.setMensaje(notificacion.getMensaje());
        if(notificacion.getCliente() !=null) {
            dto.setClienteId(notificacion.getCliente().getId());
        }
        if(notificacion.getOrdenTrabajo() !=null) {
            dto.setOrdenTrabajoId(notificacion.getOrdenTrabajo().getId());
        }

        return dto;
    }
}
