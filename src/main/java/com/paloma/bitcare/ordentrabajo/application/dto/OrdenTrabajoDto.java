package com.paloma.bitcare.ordentrabajo.application.dto;

import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.common.enums.Estado;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrdenTrabajoDto {

    private String numeroOrden;
    private String descripcion;
    private LocalDate fechaEntrega;
    private Estado estado;

    // Cliente
    private Long clienteId;
    private String numeroCliente;
    private String nombreCliente;

    // Empleado
    private Long empleadoId;
    private String numeroEmpleado;
    private String nombreEmpleado;

    // Dispositivo
    private Long dispositivoId;
    private DispositivoDto dispositivo;

    // Operaciones
    private List<OperacionDto> operaciones;
}
