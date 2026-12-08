package com.paloma.bitcare.auth.application.dto;

import com.paloma.bitcare.common.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PerfilDto {
    private String email;
    private Role role;

    private String nombre;
    private String apellidos;
    private String telefono;

    private String departamento;
    private String especialidad;
}
