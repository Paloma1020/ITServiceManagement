package com.paloma.bitcare.dto.ordentrabajo;

import com.paloma.bitcare.models.Dispositivo;
import com.paloma.bitcare.models.Estado;
import com.paloma.bitcare.models.Operacion;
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
public class OrdenTrabajoDto {
    private Long id;
    private String descipcion;
    private LocalDate fechaEntrega;

    private Estado estado;
    private Dispositivo dispositivo;
    private List<Operacion> operaciones;



}
