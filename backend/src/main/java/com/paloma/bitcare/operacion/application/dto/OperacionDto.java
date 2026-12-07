package com.paloma.bitcare.operacion.application.dto;

import com.paloma.bitcare.common.enums.Estado;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OperacionDto {
    private Long idOperacion;
    private String numeroOperacion;
    private String descripcion;
    private Long empleadoId;
    private String numeroEmpleado;
    private String nombreEmpleado;
    private Estado estado;
    private LocalDateTime dateCreation;
    private LocalDateTime dateUpdate;
    private Long ordenTrabajoId;
    private String numeroOrden;
}
