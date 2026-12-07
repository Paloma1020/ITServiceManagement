package com.paloma.bitcare.empleado.application.dto;

import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DetalleEmpleadoDto {
    private Long idEmpleado;
    private String numeroEmpleado;
    private String email;
    private String nombre;
    private String apellidos;
    private String telefono;
    private String especialidad;
    private String departamento;
    private Role roles;
    private List<OperacionDto> operacion;

}
