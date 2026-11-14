package com.paloma.bitcare.dto.ordentrabajo;

import com.paloma.bitcare.dto.cliente.DetalleClienteDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.models.Estado;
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
    private String numeroCliente;
    private String nombreCliente;

    // Empleado
    private String numeroEmpleado;
    private String nombreEmpleado;

    private DispositivoDto dispositivo;
    private List<OperacionDto> operaciones;
}
