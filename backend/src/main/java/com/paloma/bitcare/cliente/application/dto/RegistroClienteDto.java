package com.paloma.bitcare.cliente.application.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegistroClienteDto {
    private String numeroCliente;
    private String nombre;
    private String apellidos;
    private LocalDate fechaNacimiento;
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;

    private String email;
    private String password;
    private String rol;
}
