package com.paloma.bitcare.dispositivo.application.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DispositivoDetalleDto {
    private Long idDispositivo;
    private String numeroDispositivo;
    private String tipo;
    private String marca;
    private String modelo;
    private String numSerie;
    private String descripcion;
    private LocalDate fechaRegistro;

    private Long idCliente;
    private String nombreCliente;
}
