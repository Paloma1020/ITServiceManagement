package com.paloma.bitcare.dto.cliente;

import com.paloma.bitcare.models.Dispositivo;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DetalleClienteDto {
    private Long id;
    private String nombre;
    private String apellidos;
    private LocalDate fechaNacimiento;
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;
    private List<Dispositivo> dispositivos;
}
