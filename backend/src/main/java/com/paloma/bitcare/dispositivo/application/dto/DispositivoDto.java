package com.paloma.bitcare.dispositivo.application.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DispositivoDto {
    private Long idDispositivo;
    private String numeroDispositivo;
    @NotBlank(message = "El tipo es obligatorio")
    private String tipo;
    @NotBlank(message = "La marca es obligatoria")
    private String marca;
    @NotBlank(message = "El modelo es obligatorio")
    private String modelo;
    @NotBlank(message = "El número de serie es obligatorio")
    private String numSerie;
    private String descripcion;
    private LocalDate fechaRegistro;
}
