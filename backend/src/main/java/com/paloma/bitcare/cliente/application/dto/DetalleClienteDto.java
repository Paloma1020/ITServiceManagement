package com.paloma.bitcare.cliente.application.dto;

import com.paloma.bitcare.dispositivo.application.dto.DispositivoDetalleDto;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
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
    private Long idCliente;
    private String numeroCliente;
    private String nombre;
    private String apellidos;
    private String email;
    private LocalDate fechaNacimiento;
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;
    private List<DispositivoDetalleDto> dispositivos;
}
