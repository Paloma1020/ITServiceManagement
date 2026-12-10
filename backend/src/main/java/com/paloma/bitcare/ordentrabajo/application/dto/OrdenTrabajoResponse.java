package com.paloma.bitcare.ordentrabajo.application.dto;

import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDetalleDto;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrdenTrabajoResponse {

    private Long idOrdenTrabajo;
    private String numeroOrden;
    private String descripcion;
    private LocalDate fechaEntrega;
    private Estado estado;

    // Fechas
    private LocalDateTime dateCreation;
    private LocalDateTime dateUpdate;

    // Cliente
    private String numeroCliente;
    private String nombreCliente;

    // Empleado
    private String numeroEmpleado;
    private String nombreEmpleado;

    // Dispositivo
    private DispositivoDetalleDto dispositivo;

    // Operaciones
    private List<OperacionDto> operaciones;
}
