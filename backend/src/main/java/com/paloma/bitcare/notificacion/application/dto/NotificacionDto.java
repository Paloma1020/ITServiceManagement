package com.paloma.bitcare.notificacion.application.dto;

import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class NotificacionDto {
    private Long id;
    private String numeroNotificacion;
    private String mensaje;
    private LocalDateTime fecha;
    private Long clienteId;
    private Long ordenTrabajoId;

}
