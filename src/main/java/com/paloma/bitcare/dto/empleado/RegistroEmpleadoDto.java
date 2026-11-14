package com.paloma.bitcare.dto.empleado;


import com.paloma.bitcare.models.Role;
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
