package com.paloma.bitcare.empleado.application.dto;


import com.paloma.bitcare.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegistroEmpleadoDto {
    private String email;
    private String password;
    private Role roles;
    private String numeroEmpleado;
    private String nombre;
    private String apellidos;
    private String telefono;
    private String especialidad;
    private String departamento;

}
