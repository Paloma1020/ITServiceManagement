package com.paloma.bitcare.operacion.application.dto;

import com.paloma.bitcare.common.enums.Estado;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DetalleOperacionDto {
    private Long idOperacion;
    private String numeroOperacion;
    private String descripcion;
    private Estado estado;
    private LocalDateTime dateCreation;
    private LocalDateTime dateUpdate;

    // Empleado
    private Long empleadoId;
    private String numeroEmpleado;
    private String nombreEmpleado;

    // Orden de trabajo
    private Long ordenTrabajoId;
    private String numeroOrden;

    // Dispositivo
    private Long idDispositivo;
    private String numeroDispositivo;
    private String tipo;
    private String marca;
    private String modelo;
    private String numSerie;
    private String descriDispo;
}
