package com.paloma.bitcare.ordentrabajo.application.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrdenTrabajoUpdateDto {
    private String numeroOrden;
    private String descripcion;
    private LocalDate fechaEntrega;
    private Long idEmpleado;
}
