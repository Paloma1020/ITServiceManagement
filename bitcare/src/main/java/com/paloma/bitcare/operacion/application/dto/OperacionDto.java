package com.paloma.bitcare.operacion.application.dto;

import com.paloma.bitcare.common.enums.Estado;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OperacionDto {
    private String numeroOperacion;
    private String descripcion;
    private Long empleadoId;
    private String numeroEmpleado;
    private String nombreEmpleado;
    private Estado estado;
    private Long ordenTrabajoId;
    private String numeroOrden;

}
