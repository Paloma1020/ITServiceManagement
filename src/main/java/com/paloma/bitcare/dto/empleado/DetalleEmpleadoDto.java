package com.paloma.bitcare.dto.empleado;

import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.models.Role;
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
